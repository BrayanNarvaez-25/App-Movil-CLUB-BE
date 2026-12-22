import React, { useState } from 'react';
import {
  ChevronDown,
  FileText,
  LogOut,
  MapPin,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FAQ_ITEMS } from '../data/seedData';
import { ROLE_META } from '../data/permissions';
import type { UserRole } from '../types';

const ALL_ROLES: UserRole[] = [
  'dependiente',
  'subdistribuidor',
  'distribuidor',
  'mayorista',
  'detallista',
];

export function AccountView({ focusLegals = false }: { focusLegals?: boolean }) {
  const {
    user,
    updateProfile,
    addAddress,
    removeAddress,
    setDefaultAddress,
    logout,
    deleteAccount,
    resetDemo,
    loginAsRole,
    notify,
  } = useApp();

  const [phone, setPhone] = useState(user.phone);
  const [email, setEmail] = useState(user.email);
  const [birthDate, setBirthDate] = useState(user.birthDate);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [showRules, setShowRules] = useState(focusLegals);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  const [newLabel, setNewLabel] = useState('');
  const [newStreet, setNewStreet] = useState('');
  const [newCity, setNewCity] = useState('');

  const toneBg =
    user.photoTone === 'amarillo'
      ? 'bg-[#FDB71A] text-black'
      : user.photoTone === 'gris'
        ? 'bg-[#2A2A2F] text-white'
        : 'bg-[#EE3124] text-white';

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^09\d{8}$/.test(phone.trim())) {
      notify('El celular debe tener 10 dígitos e iniciar en 09.', 'warning');
      return;
    }
    updateProfile({ phone: phone.trim(), email: email.trim(), birthDate });
  };

  return (
    <div className="space-y-5">
      {/* Cabecera de perfil */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-5">
        <div className="flex items-center gap-4">
          <div className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-full text-[22px] font-extrabold ${toneBg}`}>
            {user.initials}
          </div>
          <div>
            <h2 className="font-display text-[28px] font-extrabold leading-none text-white">
              {user.fullName}
            </h2>
            <p className="mt-1 text-[13px] text-[#C7C9C8]">
              {ROLE_META[user.role].label} · Cédula {user.cedula}
            </p>
            <p className="text-[12px] text-[#878A8F]">
              {user.distributor} · {user.store}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[12px] text-[#878A8F]">Color avatar:</span>
          {(['rojo', 'amarillo', 'gris'] as const).map((tone) => (
            <button
              key={tone}
              type="button"
              onClick={() => updateProfile({ photoTone: tone })}
              aria-label={`Color ${tone}`}
              className={`h-8 w-8 rounded-full border-2 ${
                user.photoTone === tone ? 'border-white' : 'border-transparent'
              } ${tone === 'rojo' ? 'bg-[#EE3124]' : tone === 'amarillo' ? 'bg-[#FDB71A]' : 'bg-[#2A2A2F]'}`}
            />
          ))}
        </div>
      </section>

      {/* Selector rápido de perfil para demo */}
      <section className="rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-5">
        <p className="text-[12px] font-semibold text-[#FDB71A]">
          Cambio rápido de perfil (prototipo)
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {ALL_ROLES.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => loginAsRole(r, true)}
              className={`min-h-[40px] rounded-[8px] border px-3 text-[13px] font-semibold whitespace-nowrap ${
                user.role === r
                  ? 'border-[#EE3124] bg-[#EE3124] text-white'
                  : 'border-[#2A2A2F] bg-[#1C1C20] text-[#C7C9C8] hover:text-white'
              }`}
            >
              {ROLE_META[r].label}
            </button>
          ))}
        </div>
      </section>

      {/* Datos editables */}
      <form
        onSubmit={handleSaveProfile}
        className="rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-5 space-y-4"
      >
        <h3 className="font-display text-[22px] font-bold text-white">Datos personales</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-[12px] text-[#878A8F]">Celular</label>
            <input
              type="tel"
              maxLength={10}
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
              className="min-h-[46px] w-full rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3 text-[16px] text-white tabular-nums"
            />
          </div>
          <div>
            <label className="mb-1 block text-[12px] text-[#878A8F]">Correo</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="min-h-[46px] w-full rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3 text-[16px] text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-[12px] text-[#878A8F]">Fecha de nacimiento</label>
            <input
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="min-h-[46px] w-full rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3 text-[16px] text-white"
            />
          </div>
        </div>
        <button
          type="submit"
          className="min-h-[44px] rounded-[8px] bg-[#FDB71A] px-5 text-[14px] font-semibold text-black hover:bg-[#e5a616]"
        >
          Guardar cambios
        </button>
      </form>

      {/* Direcciones */}
      <section className="rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-5 space-y-4">
        <h3 className="font-display text-[22px] font-bold text-white">Direcciones guardadas</h3>
        <div className="space-y-2">
          {user.addresses.map((addr) => (
            <div
              key={addr.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-[#2A2A2F] bg-[#0B0B0D] p-3"
            >
              <div className="flex items-start gap-2.5 text-[13px]">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#FDB71A]" strokeWidth={1.75} />
                <div>
                  <p className="font-semibold text-white">
                    {addr.label} {addr.isDefault && <span className="text-[#FDB71A]">· Principal</span>}
                  </p>
                  <p className="text-[#C7C9C8]">
                    {addr.street}, {addr.city}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                {!addr.isDefault && (
                  <button
                    type="button"
                    onClick={() => setDefaultAddress(addr.id)}
                    className="min-h-[34px] rounded-[6px] border border-[#2A2A2F] px-2.5 text-[12px] text-[#C7C9C8]"
                  >
                    Hacer principal
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => removeAddress(addr.id)}
                  className="flex h-9 w-9 items-center justify-center rounded-[6px] text-[#878A8F] hover:text-[#FCA5A5]"
                  aria-label="Eliminar dirección"
                >
                  <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newLabel.trim() || !newStreet.trim() || !newCity.trim()) return;
            addAddress({
              label: newLabel.trim(),
              street: newStreet.trim(),
              city: newCity.trim(),
              province: 'Ecuador',
              reference: 'Agregada desde mi perfil',
            });
            setNewLabel('');
            setNewStreet('');
            setNewCity('');
          }}
          className="grid grid-cols-1 gap-2 sm:grid-cols-4"
        >
          <input
            type="text"
            placeholder="Etiqueta"
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            className="min-h-[42px] rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3 text-[14px] text-white"
          />
          <input
            type="text"
            placeholder="Dirección"
            value={newStreet}
            onChange={(e) => setNewStreet(e.target.value)}
            className="min-h-[42px] rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3 text-[14px] text-white sm:col-span-2"
          />
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Ciudad"
              value={newCity}
              onChange={(e) => setNewCity(e.target.value)}
              className="min-h-[42px] flex-1 rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3 text-[14px] text-white"
            />
            <button
              type="submit"
              className="min-h-[42px] shrink-0 rounded-[8px] bg-[#EE3124] px-3 text-[13px] font-semibold text-white"
            >
              Agregar
            </button>
          </div>
        </form>
      </section>

      {/* Reglamento y Preguntas frecuentes */}
      <section className="rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-5 space-y-4">
        <button
          type="button"
          onClick={() => setShowRules((v) => !v)}
          className="flex w-full items-center justify-between text-left"
        >
          <span className="flex items-center gap-2 font-display text-[22px] font-bold text-white">
            <FileText className="h-5 w-5 text-[#FDB71A]" strokeWidth={1.75} />
            Reglamento del programa y LOPDP
          </span>
          <ChevronDown
            className={`h-5 w-5 text-[#878A8F] transition-transform ${showRules ? 'rotate-180' : ''}`}
            strokeWidth={1.75}
          />
        </button>
        {showRules && (
          <div className="space-y-3 border-t border-[#2A2A2F] pt-3 text-[13px] leading-relaxed text-[#C7C9C8]">
            <div className="rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] p-3">
              <p className="text-[12px] font-semibold text-[#FDB71A]">
                Reglamento del Programa · Versión 2.1 (Vigente desde 01/11/2026)
              </p>
              <p className="mt-1">
                El programa Club de la Energía premia el registro verídico de garantías mediante código QR en territorio ecuatoriano. Los puntos disponibles vencen el 31 de diciembre de cada año y la categoría personal nunca se reduce al canjear.
              </p>
            </div>
            <div className="rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] p-3">
              <p className="text-[12px] font-semibold text-[#FDB71A]">
                Política de Privacidad y Protección de Datos (LOPDP) · Versión 1.4 (Vigente desde 01/11/2026)
              </p>
              <p className="mt-1">
                En cumplimiento de la Ley Orgánica de Protección de Datos Personales (LOPDP), puedes actualizar tus datos o eliminar tu cuenta. Al eliminarla, las garantías registradas se conservan anonimizadas para respaldo técnico.
              </p>
            </div>
          </div>
        )}

        <div className="border-t border-[#2A2A2F] pt-4">
          <h3 className="font-display text-[22px] font-bold text-white">Preguntas frecuentes</h3>
          <div className="mt-2 divide-y divide-[#2A2A2F]">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="py-2">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex min-h-[42px] w-full items-center justify-between gap-2 text-left text-[14px] font-semibold text-white"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#878A8F] transition-transform ${isOpen ? 'rotate-180' : ''}`}
                      strokeWidth={1.75}
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-2 text-[13px] leading-relaxed text-[#C7C9C8]">{item.a}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Acciones de cuenta */}
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={logout}
          className="flex min-h-[46px] items-center gap-2 rounded-[8px] border border-[#2A2A2F] bg-[#121214] px-5 text-[14px] font-semibold text-white hover:bg-[#1C1C20]"
        >
          <LogOut className="h-4 w-4" strokeWidth={1.75} />
          <span>Cerrar sesión</span>
        </button>

        <button
          type="button"
          onClick={resetDemo}
          className="flex min-h-[46px] items-center gap-2 rounded-[8px] border border-[#2A2A2F] bg-[#121214] px-5 text-[14px] font-semibold text-[#FDB71A] hover:bg-[#1C1C20]"
        >
          <RotateCcw className="h-4 w-4" strokeWidth={1.75} />
          <span>Reiniciar demo</span>
        </button>

        <button
          type="button"
          onClick={() => setShowDeleteModal(true)}
          className="flex min-h-[46px] items-center gap-2 rounded-[8px] border border-[#B91C1C]/50 bg-[#B91C1C]/10 px-5 text-[14px] font-semibold text-[#FCA5A5] hover:bg-[#B91C1C]/20"
        >
          <Trash2 className="h-4 w-4" strokeWidth={1.75} />
          <span>Eliminar cuenta</span>
        </button>
      </div>

      {/* Modal confirmar eliminación */}
      {showDeleteModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => {
            setShowDeleteModal(false);
            setDeleteConfirmText('');
          }}
        >
          <div
            className="w-full max-w-sm rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-[24px] font-bold text-white">¿Eliminar cuenta?</h3>
            <p className="mt-2 text-[14px] text-[#C7C9C8]">
              Esta acción cerrará tu sesión y dejará tus garantías registradas de forma anonimizada. Escribe <span className="font-bold text-white">ELIMINAR</span> para confirmar.
            </p>
            <input
              type="text"
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value.toUpperCase())}
              placeholder="Escribe ELIMINAR"
              className="mt-3 min-h-[46px] w-full rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3.5 text-[16px] uppercase text-white placeholder:normal-case placeholder:text-[#878A8F] focus:border-[#EE3124] focus:outline-none"
            />
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                disabled={deleteConfirmText.trim() !== 'ELIMINAR'}
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeleteConfirmText('');
                  deleteAccount();
                }}
                className="min-h-[44px] flex-1 rounded-[8px] bg-[#B91C1C] text-[14px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                Sí, eliminar
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeleteConfirmText('');
                }}
                className="min-h-[44px] flex-1 rounded-[8px] border border-[#2A2A2F] text-[14px] text-white"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
