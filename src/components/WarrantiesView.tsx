import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  QrCode,
  Search,
  ShieldAlert,
  ShieldCheck,
  Wrench,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { isPersonalPointsRole } from '../data/permissions';
import {
  BATTERY_SPECS,
  QR_BATTERY_SAMPLES,
  VEHICLE_DIRECTORY,
  WARRANTY_CHECK_ITEMS,
} from '../data/seedData';
import type { QrBatterySample, VehicleLookup, WarrantyRecord } from '../types';
import {
  calculateWarrantyPoints,
  findActivatedSerial,
  getDuplicateSerialError,
  getLastKnownKmForPlate,
  isValidClientEmail,
  validateActivationKm,
  validateManualVehicle,
  type ManualVehicleInput,
} from '../utils/warrantyRules';
import { ManualVehicleFields } from './ManualVehicleFields';

const EMPTY_MANUAL: ManualVehicleInput = {
  brand: '',
  model: '',
  year: '',
  clientName: '',
  clientPhone: '',
};

export function WarrantiesView() {
  const {
    user,
    warranties,
    warrantySubView,
    setWarrantySubView,
    activateWarranty,
    addMaintenance,
    saveRecognition,
    accelerators,
    notify,
  } = useApp();

  const earnsPoints = isPersonalPointsRole(user.role);

  const [sampleIdx, setSampleIdx] = useState(0);
  const [scanned, setScanned] = useState<QrBatterySample>(QR_BATTERY_SAMPLES[0]);
  const [scannerError, setScannerError] = useState('');
  const [plateQuery, setPlateQuery] = useState('');
  const [vehicleFound, setVehicleFound] = useState<VehicleLookup | null>(null);
  const [manualMode, setManualMode] = useState(false);
  const [manualVehicle, setManualVehicle] = useState<ManualVehicleInput>(EMPTY_MANUAL);
  const [clientEmail, setClientEmail] = useState('');
  const [plateError, setPlateError] = useState('');
  const [activationKm, setActivationKm] = useState('');
  const [activatedRecord, setActivatedRecord] = useState<WarrantyRecord | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = useRef(false);

  // Detalle, mantenimiento y reconocimiento
  const [selectedId, setSelectedId] = useState<string>(warranties[0]?.id ?? '');
  const selectedWarranty = useMemo(
    () => warranties.find((w) => w.id === selectedId) ?? warranties[0] ?? null,
    [warranties, selectedId]
  );
  const [listSearch, setListSearch] = useState('');
  const [maintKm, setMaintKm] = useState('');
  const [maintVoltage, setMaintVoltage] = useState('12,6 V');
  const [maintNotes, setMaintNotes] = useState('');
  const [showMaintForm, setShowMaintForm] = useState(false);

  // Reconocimiento de garantía
  const [showRecognition, setShowRecognition] = useState(false);
  const [recKm, setRecKm] = useState('');
  const [checkedIds, setCheckedIds] = useState<string[]>([]);

  const filteredWarranties = useMemo(() => {
    const q = listSearch.trim().toLowerCase();
    if (!q) return warranties;
    return warranties.filter(
      (w) =>
        w.plate.toLowerCase().includes(q) ||
        w.serial.toLowerCase().includes(q) ||
        w.clientName.toLowerCase().includes(q) ||
        w.batteryType.toLowerCase().includes(q)
    );
  }, [warranties, listSearch]);

  const handleSimulateScan = () => {
    const next = QR_BATTERY_SAMPLES[sampleIdx % QR_BATTERY_SAMPLES.length];
    setSampleIdx((i) => i + 1);
    const existing = findActivatedSerial(warranties, next.serial);
    if (existing) {
      const msg = getDuplicateSerialError(existing);
      setScannerError(msg);
      notify(msg, 'error');
      return;
    }
    setScannerError('');
    setScanned(next);
    setPlateQuery('');
    setVehicleFound(null);
    setManualMode(false);
    setManualVehicle(EMPTY_MANUAL);
    setClientEmail('');
    setPlateError('');
    setActivationKm('');
    setActivatedRecord(null);
    setWarrantySubView('activation');
    notify(`QR leído: ${next.batteryType} (${next.serial}).`, 'success');
  };

  const handleSearchPlate = () => {
    const clean = plateQuery.trim().toUpperCase();
    if (!clean) {
      setPlateError('Ingresa una placa (ej: PBA-4821).');
      setVehicleFound(null);
      setManualMode(false);
      return;
    }
    const found = VEHICLE_DIRECTORY.find((v) => v.plate.toUpperCase() === clean);
    if (!found) {
      setPlateError('');
      setVehicleFound(null);
      setManualMode(true);
      setActivationKm('');
      return;
    }
    setPlateError('');
    setManualMode(false);
    setVehicleFound(found);
    const lastKm = getLastKnownKmForPlate(found.plate, warranties, found.lastKm);
    setActivationKm(String(lastKm + 150));
  };

  const handleActivateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current || isSubmitting) return;

    const cleanPlate = plateQuery.trim().toUpperCase();
    if (!cleanPlate) {
      setPlateError('Ingresa una placa válida antes de guardar.');
      return;
    }

    if (!vehicleFound && !manualMode) {
      setPlateError('Busca la placa del vehículo para continuar.');
      return;
    }

    if (manualMode) {
      const manualErr = validateManualVehicle(manualVehicle);
      if (manualErr) {
        setPlateError(manualErr);
        return;
      }
    }

    if (!isValidClientEmail(clientEmail)) {
      setPlateError('Ingresa un correo electrónico válido del cliente final.');
      return;
    }

    const lastKm = getLastKnownKmForPlate(cleanPlate, warranties, vehicleFound?.lastKm ?? 0);
    const kmErr = validateActivationKm(activationKm, lastKm);
    if (kmErr) {
      setPlateError(kmErr);
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    setPlateError('');

    const result = activateWarranty({
      serial: scanned.serial,
      batteryType: scanned.batteryType,
      batteryModel: scanned.batteryModel,
      plate: vehicleFound ? vehicleFound.plate : cleanPlate,
      vehicle: vehicleFound
        ? vehicleFound.vehicle
        : `${manualVehicle.brand.trim()} ${manualVehicle.model.trim()}`,
      vehicleYear: vehicleFound ? vehicleFound.vehicleYear : Number(manualVehicle.year),
      clientName: vehicleFound ? vehicleFound.clientName : manualVehicle.clientName.trim(),
      clientPhone: vehicleFound ? vehicleFound.clientPhone : manualVehicle.clientPhone.trim(),
      clientEmail: clientEmail.trim(),
      km: Number(activationKm),
    });

    window.setTimeout(() => {
      submittingRef.current = false;
      setIsSubmitting(false);
    }, 400);

    if (!result.ok) {
      setPlateError(result.error);
      return;
    }

    setActivatedRecord(result.record);
    setSelectedId(result.record.id);
  };

  const handleAddMaintenance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedWarranty) return;
    const kmNum = Number(maintKm);
    if (!kmNum || kmNum < selectedWarranty.activationKm) {
      notify('El kilometraje debe ser igual o mayor al de activación.', 'warning');
      return;
    }
    addMaintenance(selectedWarranty.id, {
      km: kmNum,
      voltage: maintVoltage.trim() || '12,5 V',
      notes: maintNotes.trim() || 'Control preventivo registrado en tienda.',
    });
    setMaintKm('');
    setMaintNotes('');
    setShowMaintForm(false);
  };

  const toggleCheck = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleEvaluateRecognition = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedWarranty) return;
    const kmNum = Number(recKm);
    if (!kmNum || kmNum < selectedWarranty.activationKm) {
      notify('Ingresa el kilometraje actual del vehículo.', 'warning');
      return;
    }

    const disqualifyingFound = WARRANTY_CHECK_ITEMS.filter(
      (item) => item.disqualifies && checkedIds.includes(item.id)
    );
    const monthsElapsed = Math.max(
      0,
      Math.round(
        (new Date('2026-12-21').getTime() - new Date(selectedWarranty.activationDate).getTime()) /
          (1000 * 60 * 60 * 24 * 30.4)
      )
    );
    const kmElapsed = kmNum - selectedWarranty.activationKm;
    const overLimit =
      monthsElapsed > selectedWarranty.warrantyMonths || kmElapsed > selectedWarranty.warrantyKm;

    if (disqualifyingFound.length > 0 || overLimit) {
      saveRecognition(selectedWarranty.id, {
        date: '2026-12-21',
        kmAtCheck: kmNum,
        status: 'rechazada',
        coveragePct: 0,
        clientPct: 100,
        reason: overLimit
          ? 'Garantía fuera de vigencia por meses o kilometraje recorrido.'
          : `Se detectaron causales de exclusión: ${disqualifyingFound.map((d) => d.label).join(', ')}.`,
        checkedIds,
      });
    } else {
      const wearRatio = Math.min(0.6, Math.max(0, monthsElapsed / Math.max(1, selectedWarranty.warrantyMonths) * 0.5));
      const coveragePct = Math.round((1 - wearRatio) * 100);
      saveRecognition(selectedWarranty.id, {
        date: '2026-12-21',
        kmAtCheck: kmNum,
        status: 'aceptada',
        coveragePct,
        clientPct: 100 - coveragePct,
        reason: 'Batería dentro de vigencia y sin causales físicas de exclusión.',
        checkedIds,
      });
    }
  };

  const handleRequestCommercial = () => {
    if (!selectedWarranty || !selectedWarranty.recognition) return;
    saveRecognition(selectedWarranty.id, {
      ...selectedWarranty.recognition,
      status: 'comercial',
      coveragePct: 40,
      clientPct: 60,
      reason: 'Caso derivado a Garantía comercial con bonificación sugerida del 40 %.',
    });
  };

  // --- Vista 1: Lector QR simulado ---
  if (warrantySubView === 'scanner') {
    return (
      <div className="mx-auto max-w-xl space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-[28px] font-extrabold text-white">Lector QR</h2>
          <button
            type="button"
            onClick={() => setWarrantySubView('list')}
            className="flex min-h-[44px] items-center gap-1.5 rounded-[8px] border border-[#2A2A2F] bg-[#121214] px-4 text-[14px] font-medium text-[#C7C9C8] hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
            <span>Cancelar</span>
          </button>
        </div>

        <section
          data-tour="qr-scanner"
          className="rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-5"
        >
          {/* Visor simulado */}
          <div className="relative flex aspect-square max-h-[340px] w-full flex-col items-center justify-center overflow-hidden rounded-[12px] border border-[#2A2A2F] bg-black">
            <div className="be-slant-pattern absolute inset-0 opacity-70" aria-hidden="true" />
            {/* Esquinas de encuadre */}
            <div className="relative z-10 flex h-52 w-52 items-center justify-center">
              <span className="absolute left-0 top-0 h-8 w-8 rounded-tl-md border-l-4 border-t-4 border-[#FDB71A]" />
              <span className="absolute right-0 top-0 h-8 w-8 rounded-tr-md border-r-4 border-t-4 border-[#FDB71A]" />
              <span className="absolute bottom-0 left-0 h-8 w-8 rounded-bl-md border-b-4 border-l-4 border-[#FDB71A]" />
              <span className="absolute bottom-0 right-0 h-8 w-8 rounded-br-md border-b-4 border-r-4 border-[#FDB71A]" />
              <div className="flex flex-col items-center text-center">
                <QrCode className="h-16 w-16 text-[#878A8F]" strokeWidth={1.5} />
                <p className="mt-3 text-[13px] font-medium text-[#C7C9C8]">
                  Centra el código QR de la batería
                </p>
              </div>
              <div
                aria-hidden="true"
                className="absolute left-3 right-3 top-1/2 h-[2px] bg-[#EE3124]"
              />
            </div>
            <p className="relative z-10 mt-4 text-[12px] text-[#878A8F]">
              Cámara simulada para prototipo
            </p>
          </div>

          {scannerError && (
            <p className="mt-4 rounded-[8px] bg-[#B91C1C]/20 px-3 py-2 text-[13px] font-medium text-[#FCA5A5]">
              {scannerError}
            </p>
          )}

          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleSimulateScan}
              className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-[8px] bg-[#EE3124] px-6 text-[16px] font-semibold text-white hover:bg-[#C9251A]"
            >
              <QrCode className="h-5 w-5" strokeWidth={1.75} />
              <span>Simular lectura</span>
            </button>
            <button
              type="button"
              onClick={() => setWarrantySubView('list')}
              className="flex min-h-[48px] items-center justify-center rounded-[8px] border border-[#2A2A2F] px-5 text-[15px] font-medium text-[#C7C9C8] hover:bg-[#1C1C20] hover:text-white"
            >
              Cancelar
            </button>
          </div>

          <p className="mt-3 text-center text-[12px] text-[#878A8F]">
            Próxima muestra QR: <span className="font-semibold text-white">{QR_BATTERY_SAMPLES[sampleIdx % QR_BATTERY_SAMPLES.length].batteryType}</span> ({QR_BATTERY_SAMPLES[sampleIdx % QR_BATTERY_SAMPLES.length].serial})
          </p>
        </section>
      </div>
    );
  }

  // --- Vista 2: Activación de garantía ---
  if (warrantySubView === 'activation') {
    const spec = BATTERY_SPECS.find((s) => s.type === scanned.batteryType) ?? BATTERY_SPECS[0];
    const pointsPreview = calculateWarrantyPoints(user.role, scanned.batteryType, accelerators);
    const boosted = pointsPreview.earnsPoints && pointsPreview.multiplier > 1;
    const expectedPoints = pointsPreview.points;

    if (activatedRecord) {
      const showPoints = earnsPoints && activatedRecord.pointsAwarded > 0;
      return (
        <div
          data-tour="activation-view"
          className="mx-auto max-w-lg rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-6 text-center"
        >
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#15803D]/25 text-[#4ADE80]">
            <CheckCircle2 className="h-9 w-9" strokeWidth={1.75} />
          </div>
          <h2 className="font-display mt-4 text-[32px] font-extrabold text-white">
            {showPoints ? 'Garantía activada' : 'Garantía registrada'}
          </h2>
          {showPoints && (
            <p className="font-display mt-2 text-[44px] font-extrabold leading-none text-[#FDB71A] tabular-nums">
              +{activatedRecord.pointsAwarded} puntos
            </p>
          )}
          {showPoints && activatedRecord.multiplierApplied > 1 && (
            <p className="mt-2 text-[13px] font-semibold text-[#FDB71A]">
              Incluye acelerador mensual {activatedRecord.multiplierApplied}x por batería {activatedRecord.batteryType}
            </p>
          )}

          <div className="mt-5 space-y-2 rounded-[10px] border border-[#2A2A2F] bg-[#1C1C20] p-4 text-left text-[13px]">
            <p className="flex justify-between gap-2">
              <span className="text-[#878A8F]">Estado</span>
              <span className="font-semibold text-[#4ADE80]">Registrada</span>
            </p>
            <p className="flex justify-between gap-2">
              <span className="text-[#878A8F]">Serie</span>
              <span className="font-semibold text-white tabular-nums">{activatedRecord.serial}</span>
            </p>
            <p className="flex justify-between gap-2">
              <span className="text-[#878A8F]">Placa</span>
              <span className="font-semibold text-white">{activatedRecord.plate}</span>
            </p>
            <p className="flex justify-between gap-2">
              <span className="text-[#878A8F]">Vehículo</span>
              <span className="font-medium text-white">{activatedRecord.vehicle}</span>
            </p>
            <p className="flex justify-between gap-2">
              <span className="text-[#878A8F]">Cliente</span>
              <span className="font-medium text-white">{activatedRecord.clientName}</span>
            </p>
            {activatedRecord.clientEmail && (
              <p className="flex justify-between gap-2">
                <span className="text-[#878A8F]">Correo cliente</span>
                <span className="font-medium text-white">{activatedRecord.clientEmail}</span>
              </p>
            )}
            <p className="flex justify-between gap-2">
              <span className="text-[#878A8F]">Kilometraje</span>
              <span className="font-medium text-white tabular-nums">
                {activatedRecord.activationKm.toLocaleString('es-EC')} km
              </span>
            </p>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => {
                setActivatedRecord(null);
                setWarrantySubView('detail');
              }}
              className="flex min-h-[48px] flex-1 items-center justify-center rounded-[8px] border border-[#2A2A2F] text-[15px] font-semibold text-white hover:bg-[#1C1C20]"
            >
              Ver detalle
            </button>
            <button
              type="button"
              onClick={() => {
                setActivatedRecord(null);
                setWarrantySubView('list');
              }}
              className="flex min-h-[48px] flex-1 items-center justify-center rounded-[8px] bg-[#EE3124] text-[16px] font-semibold text-white hover:bg-[#C9251A]"
            >
              Finalizar
            </button>
          </div>
        </div>
      );
    }

    return (
      <form
        data-tour="activation-view"
        onSubmit={handleActivateSubmit}
        className="mx-auto max-w-2xl space-y-5"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-[28px] font-extrabold text-white">
            Activar garantía
          </h2>
          <button
            type="button"
            onClick={() => setWarrantySubView('scanner')}
            className="flex min-h-[44px] items-center gap-1.5 rounded-[8px] border border-[#2A2A2F] bg-[#121214] px-4 text-[14px] text-[#C7C9C8] hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
            <span>Reescanear</span>
          </button>
        </div>

        {/* Datos autocompletados por QR */}
        <section className="rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[12px] font-semibold text-[#FDB71A]">
                Datos autocompletados por QR
              </p>
              <h3 className="font-display mt-1 text-[24px] font-bold text-white">
                {scanned.batteryModel}
              </h3>
              <p className="mt-1 text-[13px] text-[#878A8F] tabular-nums">
                Serie: {scanned.serial} · {scanned.lot} · Garantía {spec.warrantyMonths} meses / {spec.warrantyKm.toLocaleString('es-EC')} km
              </p>
            </div>
            {pointsPreview.earnsPoints && (
              <div className="rounded-[10px] bg-[#FDB71A] px-4 py-2 text-right text-black">
                <p className="text-[11px] font-bold">Puntos a sumar</p>
                <p className="font-display text-[26px] font-extrabold leading-none tabular-nums">
                  +{expectedPoints}
                </p>
                {boosted && <p className="text-[11px] font-bold">Acelerador 2x</p>}
              </div>
            )}
          </div>
        </section>

        {/* Placa y búsqueda */}
        <section className="rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-5 space-y-4">
          <div>
            <label htmlFor="act-plate" className="mb-1.5 block text-[13px] font-medium text-[#C7C9C8]">
              Placa del vehículo
            </label>
            <div className="flex gap-2">
              <input
                id="act-plate"
                type="text"
                value={plateQuery}
                onChange={(e) => setPlateQuery(e.target.value.toUpperCase())}
                placeholder="Ej: PBA-4821"
                className="min-h-[48px] flex-1 rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3.5 text-[16px] font-semibold uppercase text-white placeholder:normal-case placeholder:font-normal placeholder:text-[#878A8F] focus:border-[#FDB71A] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleSearchPlate}
                className="flex min-h-[48px] shrink-0 items-center gap-2 rounded-[8px] bg-[#FDB71A] px-5 text-[15px] font-semibold text-black hover:bg-[#e5a616]"
              >
                <Search className="h-4 w-4" strokeWidth={1.75} />
                <span>Buscar</span>
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5 text-[12px] text-[#878A8F]">
              <span>Placas demo:</span>
              {VEHICLE_DIRECTORY.slice(0, 3).map((v) => (
                <button
                  key={v.plate}
                  type="button"
                  onClick={() => {
                    setPlateQuery(v.plate);
                    setVehicleFound(v);
                    setManualMode(false);
                    const lastKm = getLastKnownKmForPlate(v.plate, warranties, v.lastKm);
                    setActivationKm(String(lastKm + 150));
                    setPlateError('');
                  }}
                  className="font-semibold text-[#C7C9C8] underline hover:text-[#FDB71A]"
                >
                  {v.plate}
                </button>
              ))}
            </div>
          </div>

          {plateError && (
            <p className="rounded-[8px] bg-[#B91C1C]/20 px-3 py-2 text-[13px] font-medium text-[#FCA5A5]">
              {plateError}
            </p>
          )}

          {vehicleFound && (
            <div className="grid grid-cols-1 gap-3 rounded-[10px] border border-[#15803D]/40 bg-[#15803D]/10 p-4 sm:grid-cols-2">
              <div>
                <p className="text-[12px] text-[#878A8F]">Vehículo</p>
                <p className="text-[14px] font-semibold text-white">
                  {vehicleFound.vehicle} ({vehicleFound.vehicleYear})
                </p>
              </div>
              <div>
                <p className="text-[12px] text-[#878A8F]">Cliente final</p>
                <p className="text-[14px] font-semibold text-white">{vehicleFound.clientName}</p>
              </div>
              <div>
                <p className="text-[12px] text-[#878A8F]">Contacto</p>
                <p className="text-[14px] text-[#C7C9C8] tabular-nums">{vehicleFound.clientPhone}</p>
              </div>
              <div>
                <p className="text-[12px] text-[#878A8F]">Último registro</p>
                <p className="text-[14px] text-[#C7C9C8] tabular-nums">
                  {vehicleFound.lastKm.toLocaleString('es-EC')} km
                </p>
              </div>
            </div>
          )}

          {manualMode && (
            <ManualVehicleFields value={manualVehicle} onChange={setManualVehicle} />
          )}

          <div>
            <label htmlFor="act-email" className="mb-1.5 block text-[13px] font-medium text-[#C7C9C8]">
              Correo electrónico del cliente final (obligatorio)
            </label>
            <input
              id="act-email"
              type="email"
              value={clientEmail}
              onChange={(e) => setClientEmail(e.target.value)}
              placeholder="cliente@ejemplo.ec"
              required
              className="min-h-[48px] w-full rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3.5 text-[16px] text-white placeholder:text-[#878A8F] focus:border-[#FDB71A] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="act-km" className="mb-1.5 block text-[13px] font-medium text-[#C7C9C8]">
              Kilometraje actual
            </label>
            <input
              id="act-km"
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              value={activationKm}
              onChange={(e) => setActivationKm(e.target.value)}
              placeholder="Ej: 42450"
              className="min-h-[48px] w-full rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3.5 text-[16px] text-white tabular-nums placeholder:text-[#878A8F] focus:border-[#FDB71A] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting || (!vehicleFound && !manualMode) || !activationKm || !clientEmail}
            className="flex min-h-[48px] w-full items-center justify-center rounded-[8px] bg-[#EE3124] px-6 text-[16px] font-semibold text-white transition-colors hover:bg-[#C9251A] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isSubmitting
              ? 'Guardando...'
              : pointsPreview.earnsPoints
                ? `Guardar activación (+${expectedPoints} puntos)`
                : 'Guardar activación'}
          </button>
        </section>
      </form>
    );
  }

  // --- Vista 3: Detalle, mantenimiento y reconocimiento ---
  if (warrantySubView === 'detail' && selectedWarranty) {
    const monthsElapsed = Math.max(
      0,
      Math.round(
        (new Date('2026-12-21').getTime() - new Date(selectedWarranty.activationDate).getTime()) /
          (1000 * 60 * 60 * 24 * 30.4)
      )
    );
    const remainingMonths = Math.max(0, selectedWarranty.warrantyMonths - monthsElapsed);
    const lastKm =
      selectedWarranty.maintenances[0]?.km ?? selectedWarranty.activationKm;
    const remainingKm = Math.max(
      0,
      selectedWarranty.warrantyKm - (lastKm - selectedWarranty.activationKm)
    );

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setShowMaintForm(false);
              setShowRecognition(false);
              setWarrantySubView('list');
            }}
            className="flex min-h-[44px] items-center gap-2 rounded-[8px] border border-[#2A2A2F] bg-[#121214] px-4 text-[14px] font-medium text-white hover:bg-[#1C1C20]"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
            <span>Volver al listado</span>
          </button>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setShowMaintForm((v) => !v);
                setShowRecognition(false);
              }}
              className="flex min-h-[44px] items-center gap-2 rounded-[8px] bg-[#FDB71A] px-4 text-[14px] font-semibold text-black hover:bg-[#e5a616]"
            >
              <Wrench className="h-4 w-4" strokeWidth={1.75} />
              <span>Nuevo mantenimiento</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setShowRecognition((v) => !v);
                setShowMaintForm(false);
                setRecKm(String(lastKm + 500));
                setCheckedIds(selectedWarranty.recognition?.checkedIds ?? []);
              }}
              className="flex min-h-[44px] items-center gap-2 rounded-[8px] bg-[#EE3124] px-4 text-[14px] font-semibold text-white hover:bg-[#C9251A]"
            >
              <ClipboardCheck className="h-4 w-4" strokeWidth={1.75} />
              <span>Reconocimiento de garantía</span>
            </button>
          </div>
        </div>

        {/* Resumen garantía */}
        <section className="rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-[12px] font-semibold text-[#FDB71A] tabular-nums">
                {selectedWarranty.serial} · {selectedWarranty.batteryType}
              </p>
              <h2 className="font-display mt-1 text-[28px] font-extrabold text-white">
                {selectedWarranty.plate} — {selectedWarranty.vehicle}
              </h2>
              <p className="mt-1 text-[14px] text-[#C7C9C8]">
                {selectedWarranty.clientName} · {selectedWarranty.clientPhone}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 rounded-[10px] border border-[#2A2A2F] bg-[#1C1C20] px-4 py-3 text-center">
              <div>
                <p className="font-display text-[22px] font-bold text-[#FDB71A] tabular-nums">
                  {remainingMonths} m
                </p>
                <p className="text-[11px] text-[#878A8F]">Garantía restante</p>
              </div>
              <div>
                <p className="font-display text-[22px] font-bold text-white tabular-nums">
                  {remainingKm.toLocaleString('es-EC')}
                </p>
                <p className="text-[11px] text-[#878A8F]">km restantes</p>
              </div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#2A2A2F] pt-4 text-[13px] sm:grid-cols-4">
            <div>
              <p className="text-[#878A8F]">Fecha activación</p>
              <p className="mt-0.5 font-semibold text-white tabular-nums">{selectedWarranty.activationDate}</p>
            </div>
            <div>
              <p className="text-[#878A8F]">Km activación</p>
              <p className="mt-0.5 font-semibold text-white tabular-nums">
                {selectedWarranty.activationKm.toLocaleString('es-EC')} km
              </p>
            </div>
            <div>
              <p className="text-[#878A8F]">Estado / Puntos</p>
              <p className="mt-0.5 font-semibold text-[#FDB71A] tabular-nums">
                {selectedWarranty.pointsAwarded > 0
                  ? `Registrada · +${selectedWarranty.pointsAwarded} pts`
                  : 'Registrada'}
              </p>
            </div>
            <div>
              <p className="text-[#878A8F]">Mantenimientos</p>
              <p className="mt-0.5 font-semibold text-white tabular-nums">
                {selectedWarranty.maintenances.length}
              </p>
            </div>
          </div>
        </section>

        {/* Formulario nuevo mantenimiento */}
        {showMaintForm && (
          <form
            onSubmit={handleAddMaintenance}
            className="rounded-[14px] border border-[#FDB71A]/50 bg-[#121214] p-5 space-y-4"
          >
            <h3 className="font-display text-[22px] font-bold text-white">
              Registrar mantenimiento
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[13px] text-[#C7C9C8]">Kilometraje actual</label>
                <input
                  type="number"
                  inputMode="numeric"
                  required
                  value={maintKm}
                  onChange={(e) => setMaintKm(e.target.value)}
                  placeholder={`Mínimo ${selectedWarranty.activationKm}`}
                  className="min-h-[46px] w-full rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3.5 text-[16px] text-white tabular-nums focus:border-[#FDB71A] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[13px] text-[#C7C9C8]">Voltaje medido</label>
                <input
                  type="text"
                  value={maintVoltage}
                  onChange={(e) => setMaintVoltage(e.target.value)}
                  className="min-h-[46px] w-full rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3.5 text-[16px] text-white tabular-nums focus:border-[#FDB71A] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-[13px] text-[#C7C9C8]">Observaciones</label>
                <textarea
                  rows={2}
                  value={maintNotes}
                  onChange={(e) => setMaintNotes(e.target.value)}
                  placeholder="Estado de bornes, alternador, sujeción..."
                  className="w-full rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] p-3 text-[16px] text-white placeholder:text-[#878A8F] focus:border-[#FDB71A] focus:outline-none"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="min-h-[44px] rounded-[8px] bg-[#FDB71A] px-5 text-[15px] font-semibold text-black hover:bg-[#e5a616]"
              >
                Guardar mantenimiento
              </button>
              <button
                type="button"
                onClick={() => setShowMaintForm(false)}
                className="min-h-[44px] rounded-[8px] border border-[#2A2A2F] px-4 text-[14px] text-[#C7C9C8]"
              >
                Cancelar
              </button>
            </div>
          </form>
        )}

        {/* Reconocimiento de garantía (14 checks exactos del spec) */}
        {showRecognition && (
          <form
            onSubmit={handleEvaluateRecognition}
            className="rounded-[14px] border border-[#EE3124]/50 bg-[#121214] p-5 space-y-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="font-display text-[24px] font-bold text-white">
                  Reconocimiento de garantía
                </h3>
                <p className="mt-0.5 text-[13px] text-[#878A8F]">
                  Marca únicamente las condiciones físicas encontradas en la revisión.
                </p>
              </div>
              <span className="text-[12px] font-semibold text-[#FDB71A] tabular-nums">
                {selectedWarranty.maintenances.length} mantenimientos registrados
              </span>
            </div>

            <div className="max-w-xs">
              <label className="mb-1 block text-[13px] text-[#C7C9C8]">Kilometraje actual</label>
              <input
                type="number"
                inputMode="numeric"
                required
                value={recKm}
                onChange={(e) => setRecKm(e.target.value)}
                className="min-h-[46px] w-full rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3.5 text-[16px] text-white tabular-nums focus:border-[#FDB71A] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {WARRANTY_CHECK_ITEMS.map((item) => {
                const checked = checkedIds.includes(item.id);
                return (
                  <label
                    key={item.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-[8px] border p-3 transition-colors ${
                      checked
                        ? item.disqualifies
                          ? 'border-[#B91C1C] bg-[#B91C1C]/15'
                          : 'border-[#FDB71A] bg-[#FDB71A]/10'
                        : 'border-[#2A2A2F] bg-[#1C1C20] hover:border-[#878A8F]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleCheck(item.id)}
                      className="mt-0.5 h-5 w-5 shrink-0 accent-[#EE3124]"
                    />
                    <div className="min-w-0">
                      <p className="text-[14px] font-medium text-white">{item.label}</p>
                      <p className="text-[12px] text-[#878A8F]">{item.hint}</p>
                    </div>
                  </label>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="submit"
                className="min-h-[48px] rounded-[8px] bg-[#EE3124] px-6 text-[16px] font-semibold text-white hover:bg-[#C9251A]"
              >
                Evaluar garantía
              </button>
              <button
                type="button"
                onClick={() => setShowRecognition(false)}
                className="min-h-[48px] rounded-[8px] border border-[#2A2A2F] px-5 text-[15px] text-[#C7C9C8]"
              >
                Cerrar evaluación
              </button>
            </div>
          </form>
        )}

        {/* Resultado del reconocimiento */}
        {selectedWarranty.recognition && (
          <section
            className={`rounded-[14px] border p-5 ${
              selectedWarranty.recognition.status === 'aceptada'
                ? 'border-[#15803D] bg-[#15803D]/15'
                : selectedWarranty.recognition.status === 'comercial'
                  ? 'border-[#B45309] bg-[#B45309]/15'
                  : 'border-[#B91C1C] bg-[#B91C1C]/15'
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                {selectedWarranty.recognition.status === 'aceptada' ? (
                  <ShieldCheck className="h-7 w-7 shrink-0 text-[#4ADE80]" strokeWidth={1.75} />
                ) : selectedWarranty.recognition.status === 'comercial' ? (
                  <AlertTriangle className="h-7 w-7 shrink-0 text-[#FDB71A]" strokeWidth={1.75} />
                ) : (
                  <XCircle className="h-7 w-7 shrink-0 text-[#FCA5A5]" strokeWidth={1.75} />
                )}
                <div>
                  <h3 className="font-display text-[26px] font-extrabold text-white">
                    {selectedWarranty.recognition.status === 'aceptada'
                      ? 'Aceptada'
                      : selectedWarranty.recognition.status === 'comercial'
                        ? 'Garantía comercial'
                        : 'Rechazada'}
                  </h3>
                  <p className="mt-1 text-[14px] text-[#E5E7EB]">
                    {selectedWarranty.recognition.reason}
                  </p>
                </div>
              </div>

              <div className="flex gap-4 text-center">
                <div className="rounded-[8px] bg-black/40 px-4 py-2">
                  <p className="font-display text-[26px] font-extrabold text-[#FDB71A] tabular-nums">
                    {selectedWarranty.recognition.coveragePct} %
                  </p>
                  <p className="text-[11px] text-[#C7C9C8]">Cubre garantía</p>
                </div>
                <div className="rounded-[8px] bg-black/40 px-4 py-2">
                  <p className="font-display text-[26px] font-extrabold text-white tabular-nums">
                    {selectedWarranty.recognition.clientPct} %
                  </p>
                  <p className="text-[11px] text-[#C7C9C8]">Asume cliente</p>
                </div>
              </div>
            </div>

            {selectedWarranty.recognition.status === 'rechazada' && (
              <button
                type="button"
                onClick={handleRequestCommercial}
                className="mt-4 min-h-[44px] rounded-[8px] bg-[#FDB71A] px-5 text-[14px] font-semibold text-black hover:bg-[#e5a616]"
              >
                Solicitar garantía comercial
              </button>
            )}
          </section>
        )}

        {/* Historial de mantenimientos */}
        <section className="rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-5">
          <h3 className="font-display text-[22px] font-bold text-white">
            Historial de mantenimientos
          </h3>
          {selectedWarranty.maintenances.length === 0 ? (
            <p className="mt-3 text-[14px] text-[#878A8F]">
              Aún no registra mantenimientos preventivos.
            </p>
          ) : (
            <div className="mt-3 divide-y divide-[#2A2A2F]">
              {selectedWarranty.maintenances.map((m) => (
                <div key={m.id} className="flex flex-wrap items-start justify-between gap-2 py-3">
                  <div>
                    <p className="text-[14px] font-semibold text-white">
                      {m.km.toLocaleString('es-EC')} km · {m.voltage}
                    </p>
                    <p className="mt-0.5 text-[13px] text-[#C7C9C8]">{m.notes}</p>
                    <p className="mt-0.5 text-[12px] text-[#878A8F]">Técnico: {m.technician}</p>
                  </div>
                  <span className="text-[12px] text-[#878A8F] tabular-nums">{m.date}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    );
  }

  // --- Vista principal: listado de garantías y botón Registrar QR ---
  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-[28px] font-extrabold text-white">
            Garantías y mantenimientos
          </h2>
          <p className="text-[13px] text-[#878A8F]">
            Escanea un código QR para activar una nueva garantía o revisa el historial.
          </p>
        </div>

        <button
          type="button"
          data-tour="btn-registrar"
          onClick={() => setWarrantySubView('scanner')}
          className="flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-[8px] bg-[#EE3124] px-5 text-[16px] font-semibold text-white transition-colors hover:bg-[#C9251A]"
        >
          <QrCode className="h-5 w-5" strokeWidth={1.75} />
          <span>Registrar garantía (QR)</span>
        </button>
      </div>

      {/* Buscador */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#878A8F]" strokeWidth={1.75} />
        <input
          type="search"
          value={listSearch}
          onChange={(e) => setListSearch(e.target.value)}
          placeholder="Buscar por placa, serie, cliente o tipo de batería"
          className="min-h-[46px] w-full rounded-[8px] border border-[#2A2A2F] bg-[#121214] pl-10 pr-4 text-[16px] text-white placeholder:text-[#878A8F] focus:border-[#FDB71A] focus:outline-none"
        />
      </div>

      {/* Listado */}
      {filteredWarranties.length === 0 ? (
        <div className="rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-8 text-center">
          <ShieldAlert className="mx-auto h-8 w-8 text-[#878A8F]" strokeWidth={1.75} />
          <p className="mt-2 text-[14px] text-[#C7C9C8]">
            No encontramos garantías con ese criterio.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {filteredWarranties.map((w) => (
            <button
              key={w.id}
              type="button"
              onClick={() => {
                setSelectedId(w.id);
                setShowMaintForm(false);
                setShowRecognition(false);
                setWarrantySubView('detail');
              }}
              className="flex flex-col rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-4 text-left transition-colors hover:border-[#FDB71A]"
            >
              <div className="flex w-full items-start justify-between gap-2">
                <div>
                  <p className="text-[12px] font-medium text-[#878A8F] tabular-nums">
                    {w.serial} · {w.activationDate}
                  </p>
                  <h3 className="font-display mt-0.5 text-[22px] font-bold text-white">
                    {w.plate} · {w.batteryType}
                  </h3>
                </div>
                <span className="font-display text-[20px] font-extrabold text-[#FDB71A] tabular-nums">
                  {w.pointsAwarded > 0 ? `+${w.pointsAwarded} pts` : 'Registrada'}
                </span>
              </div>

              <p className="mt-1 text-[14px] text-[#C7C9C8]">{w.vehicle}</p>
              <p className="mt-0.5 text-[13px] text-[#878A8F]">{w.clientName}</p>

              <div className="mt-3 flex w-full flex-wrap items-center justify-between gap-2 border-t border-[#2A2A2F] pt-3 text-[12px]">
                <span className="text-[#C7C9C8] tabular-nums">
                  {w.maintenances.length} mantenimientos · {w.activationKm.toLocaleString('es-EC')} km
                </span>
                <span className="font-semibold text-[#FDB71A]">
                  {w.recognition
                    ? w.recognition.status === 'aceptada'
                      ? 'Garantía aceptada'
                      : w.recognition.status === 'comercial'
                        ? 'Garantía comercial'
                        : 'Garantía rechazada'
                    : 'Ver detalle y revisar'}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
