import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DISTRIBUTOR_OPTIONS, PROFILE_PRESETS } from '../data/seedData';
import { ROLE_META } from '../data/permissions';
import type { UserRole } from '../types';
import { BrandLogo } from './BrandLogo';

const ALL_ROLES: UserRole[] = [
  'dependiente',
  'subdistribuidor',
  'distribuidor',
  'mayorista',
  'detallista',
];

export function AccessFlow() {
  const {
    accessStep,
    setAccessStep,
    user,
    loginAsRole,
    acceptConsents,
    completeProfile,
    registerSubdistributor,
    pendingSubdistributor,
    notify,
  } = useApp();

  // Estado Login
  const [selectedRole, setSelectedRole] = useState<UserRole>('dependiente');
  const [cedula, setCedula] = useState(PROFILE_PRESETS.dependiente.cedula);
  const [password, setPassword] = useState('Energia2026');
  const [showPass, setShowPass] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotCedula, setForgotCedula] = useState('');
  const [forgotSent, setForgotSent] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Estado Primer Ingreso
  const [acceptRules, setAcceptRules] = useState(false);
  const [acceptLopdp, setAcceptLopdp] = useState(false);

  // Estado Completar Datos
  const [phone, setPhone] = useState(user.phone);
  const [email, setEmail] = useState(user.email);
  const [birthDate, setBirthDate] = useState(user.birthDate);
  const [profileErr, setProfileErr] = useState('');

  // Estado Registro Subdistribuidor
  const [subCode, setSubCode] = useState('');
  const [subName, setSubName] = useState('');
  const [subCedula, setSubCedula] = useState('');
  const [subDistributor, setSubDistributor] = useState(DISTRIBUTOR_OPTIONS[0]);
  const [subPhone, setSubPhone] = useState('');
  const [subEmail, setSubEmail] = useState('');
  const [subPass, setSubPass] = useState('');
  const [subShowPass, setSubShowPass] = useState(false);
  const [subErr, setSubErr] = useState('');

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    setCedula(PROFILE_PRESETS[role].cedula);
    setLoginError('');
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{10}$/.test(cedula.trim())) {
      setLoginError('Ingresa una cédula válida de 10 dígitos.');
      return;
    }
    if (password.trim().length < 6) {
      setLoginError('Ingresa tu clave para continuar.');
      return;
    }
    setLoginError('');
    setPhone(PROFILE_PRESETS[selectedRole].phone);
    setEmail(PROFILE_PRESETS[selectedRole].email);
    setBirthDate(PROFILE_PRESETS[selectedRole].birthDate);
    setAcceptRules(false);
    setAcceptLopdp(false);
    loginAsRole(selectedRole, false);
  };

  const handleCompleteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^09\d{8}$/.test(phone.trim())) {
      setProfileErr('El celular debe tener 10 dígitos e iniciar en 09.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setProfileErr('Ingresa un correo electrónico válido.');
      return;
    }
    if (!birthDate) {
      setProfileErr('Selecciona tu fecha de nacimiento.');
      return;
    }
    setProfileErr('');
    completeProfile({ phone: phone.trim(), email: email.trim(), birthDate });
  };

  const handleSubSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (subCode.trim().length < 4) {
      setSubErr('Ingresa el código de registro entregado por tu distribuidor.');
      return;
    }
    if (subName.trim().length < 5) {
      setSubErr('Ingresa nombres y apellidos completos.');
      return;
    }
    if (!/^\d{10}$/.test(subCedula.trim())) {
      setSubErr('La cédula debe tener 10 dígitos numéricos.');
      return;
    }
    if (!/^09\d{8}$/.test(subPhone.trim())) {
      setSubErr('El celular debe tener 10 dígitos e iniciar en 09.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(subEmail.trim())) {
      setSubErr('Ingresa un correo electrónico válido.');
      return;
    }
    if (subPass.length < 8 || !/[A-Za-z]/.test(subPass) || !/\d/.test(subPass)) {
      setSubErr('La clave debe tener al menos 8 caracteres, incluyendo letras y números.');
      return;
    }
    setSubErr('');
    registerSubdistributor({
      code: subCode.trim().toUpperCase(),
      fullName: subName.trim(),
      cedula: subCedula.trim(),
      distributor: subDistributor,
      phone: subPhone.trim(),
      email: subEmail.trim(),
    });
  };

  // --- Pantalla 2: Primer ingreso ---
  if (accessStep === 'primer-ingreso') {
    return (
      <div className="be-slant-pattern flex min-h-screen items-center justify-center bg-black px-4 py-8">
        <div className="w-full max-w-lg rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-6">
          <div className="mb-6 flex items-center justify-between gap-4">
            <BrandLogo variant="horizontal-color" className="h-9 w-auto" />
            <span className="text-[12px] font-medium text-[#878A8F]">Paso 1 de 2</span>
          </div>

          <h1 className="font-display text-[32px] font-extrabold leading-tight text-white">
            Primer ingreso
          </h1>
          <p className="mt-2 text-[14px] leading-relaxed text-[#C7C9C8]">
            Hola, <span className="font-semibold text-white">{user.fullName}</span>. Antes de ingresar como{' '}
            <span className="font-semibold text-[#FDB71A]">{ROLE_META[user.role].label}</span>, acepta los documentos obligatorios del programa.
          </p>

          <div className="mt-5 space-y-3">
            <label className="flex cursor-pointer items-start gap-3 rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] p-4 transition-colors hover:border-[#878A8F]">
              <input
                type="checkbox"
                checked={acceptRules}
                onChange={(e) => setAcceptRules(e.target.checked)}
                className="mt-1 h-5 w-5 shrink-0 accent-[#EE3124]"
              />
              <div>
                <p className="text-[15px] font-semibold text-white">
                  Reglamento del programa Club de la Energía
                </p>
                <p className="mt-1 text-[13px] text-[#878A8F]">
                  Reglas de acumulación por QR, tabla de categorías, vencimiento anual el 31/12 y condiciones de canje.
                </p>
              </div>
            </label>

            <label className="flex cursor-pointer items-start gap-3 rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] p-4 transition-colors hover:border-[#878A8F]">
              <input
                type="checkbox"
                checked={acceptLopdp}
                onChange={(e) => setAcceptLopdp(e.target.checked)}
                className="mt-1 h-5 w-5 shrink-0 accent-[#EE3124]"
              />
              <div>
                <p className="text-[15px] font-semibold text-white">
                  Protección de datos personales (LOPDP)
                </p>
                <p className="mt-1 text-[13px] text-[#878A8F]">
                  Autorizo el tratamiento de mis datos de contacto para gestionar garantías, premios y comunicaciones del programa.
                </p>
              </div>
            </label>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => setAccessStep('login')}
              className="flex min-h-[48px] items-center justify-center gap-2 rounded-[8px] border border-[#2A2A2F] px-5 text-[15px] font-medium text-[#C7C9C8] hover:bg-[#1C1C20] hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
              <span>Volver</span>
            </button>
            <button
              type="button"
              disabled={!acceptRules || !acceptLopdp}
              onClick={() => acceptConsents(acceptRules, acceptLopdp)}
              className="flex min-h-[48px] flex-1 items-center justify-center rounded-[8px] bg-[#EE3124] px-6 text-[16px] font-semibold text-white transition-colors hover:bg-[#C9251A] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Continuar
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- Pantalla 3: Completar datos ---
  if (accessStep === 'completar-datos') {
    return (
      <div className="be-slant-pattern flex min-h-screen items-center justify-center bg-black px-4 py-8">
        <form
          onSubmit={handleCompleteSubmit}
          className="w-full max-w-lg rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-6"
        >
          <div className="mb-6 flex items-center justify-between gap-4">
            <BrandLogo variant="horizontal-color" className="h-9 w-auto" />
            <span className="text-[12px] font-medium text-[#878A8F]">Paso 2 de 2</span>
          </div>

          <h1 className="font-display text-[32px] font-extrabold leading-tight text-white">
            Completar datos
          </h1>
          <p className="mt-1 text-[14px] text-[#878A8F]">
            Verifica tu información precargada y actualiza tus datos de contacto.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-3 rounded-[8px] border border-[#2A2A2F] bg-[#0B0B0D] p-4 sm:grid-cols-2">
            <div>
              <p className="text-[12px] text-[#878A8F]">Cédula</p>
              <p className="mt-0.5 text-[14px] font-semibold text-white tabular-nums">{user.cedula}</p>
            </div>
            <div>
              <p className="text-[12px] text-[#878A8F]">Nombres</p>
              <p className="mt-0.5 text-[14px] font-semibold text-white">{user.fullName}</p>
            </div>
            <div>
              <p className="text-[12px] text-[#878A8F]">Distribuidor</p>
              <p className="mt-0.5 text-[14px] font-medium text-[#C7C9C8]">{user.distributor}</p>
            </div>
            <div>
              <p className="text-[12px] text-[#878A8F]">Tienda</p>
              <p className="mt-0.5 text-[14px] font-medium text-[#C7C9C8]">{user.store}</p>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <label htmlFor="comp-phone" className="mb-1.5 block text-[13px] font-medium text-[#C7C9C8]">
                Celular (10 dígitos, inicia en 09)
              </label>
              <input
                id="comp-phone"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                className="min-h-[48px] w-full rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3.5 text-[16px] text-white placeholder:text-[#878A8F] focus:border-[#FDB71A] focus:outline-none tabular-nums"
                placeholder="0990001122"
                required
              />
            </div>

            <div>
              <label htmlFor="comp-email" className="mb-1.5 block text-[13px] font-medium text-[#C7C9C8]">
                Correo electrónico
              </label>
              <input
                id="comp-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="min-h-[48px] w-full rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3.5 text-[16px] text-white placeholder:text-[#878A8F] focus:border-[#FDB71A] focus:outline-none"
                placeholder="nombre@ejemplo.ec"
                required
              />
            </div>

            <div>
              <label htmlFor="comp-birth" className="mb-1.5 block text-[13px] font-medium text-[#C7C9C8]">
                Fecha de nacimiento
              </label>
              <input
                id="comp-birth"
                type="date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="min-h-[48px] w-full rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3.5 text-[16px] text-white focus:border-[#FDB71A] focus:outline-none"
                required
              />
            </div>
          </div>

          {profileErr && (
            <p className="mt-4 rounded-[8px] bg-[#B91C1C]/20 px-3 py-2 text-[13px] font-medium text-[#FCA5A5]">
              {profileErr}
            </p>
          )}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => setAccessStep('primer-ingreso')}
              className="flex min-h-[48px] items-center justify-center rounded-[8px] border border-[#2A2A2F] px-5 text-[15px] font-medium text-[#C7C9C8] hover:bg-[#1C1C20] hover:text-white"
            >
              Atrás
            </button>
            <button
              type="submit"
              className="flex min-h-[48px] flex-1 items-center justify-center rounded-[8px] bg-[#EE3124] px-6 text-[16px] font-semibold text-white transition-colors hover:bg-[#C9251A]"
            >
              Confirmar e ingresar
            </button>
          </div>
        </form>
      </div>
    );
  }

  // --- Pantalla 4: Registro de subdistribuidor ---
  if (accessStep === 'registro-subdistribuidor') {
    return (
      <div className="be-slant-pattern flex min-h-screen items-center justify-center bg-black px-4 py-8">
        <form
          onSubmit={handleSubSubmit}
          className="w-full max-w-lg rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-6"
        >
          <div className="mb-5 flex items-center justify-between">
            <BrandLogo variant="horizontal-color" className="h-9 w-auto" />
            <button
              type="button"
              onClick={() => setAccessStep('login')}
              className="flex h-10 items-center gap-1.5 rounded-[8px] px-3 text-[13px] font-medium text-[#878A8F] hover:bg-[#1C1C20] hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
              <span>Login</span>
            </button>
          </div>

          <h1 className="font-display text-[30px] font-extrabold leading-tight text-white">
            Registro de subdistribuidor
          </h1>
          <p className="mt-1 text-[14px] text-[#878A8F]">
            Los demás perfiles se activan directamente por Baterías Ecuador.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="sub-code" className="mb-1 block text-[13px] font-medium text-[#C7C9C8]">
                Código de registro
              </label>
              <input
                id="sub-code"
                type="text"
                value={subCode}
                onChange={(e) => setSubCode(e.target.value.toUpperCase())}
                placeholder="Ej: BE-SUB-2026"
                className="min-h-[46px] w-full rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3.5 text-[16px] text-white uppercase placeholder:normal-case placeholder:text-[#878A8F] focus:border-[#FDB71A] focus:outline-none"
                required
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="sub-name" className="mb-1 block text-[13px] font-medium text-[#C7C9C8]">
                Nombres completos
              </label>
              <input
                id="sub-name"
                type="text"
                value={subName}
                onChange={(e) => setSubName(e.target.value)}
                placeholder="Nombre y apellido"
                className="min-h-[46px] w-full rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3.5 text-[16px] text-white placeholder:text-[#878A8F] focus:border-[#FDB71A] focus:outline-none"
                required
              />
            </div>

            <div>
              <label htmlFor="sub-ced" className="mb-1 block text-[13px] font-medium text-[#C7C9C8]">
                Cédula
              </label>
              <input
                id="sub-ced"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={subCedula}
                onChange={(e) => setSubCedula(e.target.value.replace(/\D/g, ''))}
                placeholder="1799000000"
                className="min-h-[46px] w-full rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3.5 text-[16px] text-white tabular-nums placeholder:text-[#878A8F] focus:border-[#FDB71A] focus:outline-none"
                required
              />
            </div>

            <div>
              <label htmlFor="sub-phone" className="mb-1 block text-[13px] font-medium text-[#C7C9C8]">
                Celular
              </label>
              <input
                id="sub-phone"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={subPhone}
                onChange={(e) => setSubPhone(e.target.value.replace(/\D/g, ''))}
                placeholder="0990000000"
                className="min-h-[46px] w-full rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3.5 text-[16px] text-white tabular-nums placeholder:text-[#878A8F] focus:border-[#FDB71A] focus:outline-none"
                required
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="sub-email" className="mb-1 block text-[13px] font-medium text-[#C7C9C8]">
                Correo electrónico
              </label>
              <input
                id="sub-email"
                type="email"
                value={subEmail}
                onChange={(e) => setSubEmail(e.target.value)}
                placeholder="correo@ejemplo.ec"
                className="min-h-[46px] w-full rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3.5 text-[16px] text-white placeholder:text-[#878A8F] focus:border-[#FDB71A] focus:outline-none"
                required
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="sub-dist" className="mb-1 block text-[13px] font-medium text-[#C7C9C8]">
                Distribuidor asignado
              </label>
              <select
                id="sub-dist"
                value={subDistributor}
                onChange={(e) => setSubDistributor(e.target.value)}
                className="min-h-[46px] w-full rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3.5 text-[16px] text-white focus:border-[#FDB71A] focus:outline-none"
              >
                {DISTRIBUTOR_OPTIONS.map((opt) => (
                  <option key={opt} value={opt} className="bg-[#121214]">
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="sub-pass" className="mb-1 block text-[13px] font-medium text-[#C7C9C8]">
                Crear clave (mínimo 8 caracteres, letras y números)
              </label>
              <div className="relative">
                <input
                  id="sub-pass"
                  type={subShowPass ? 'text' : 'password'}
                  value={subPass}
                  onChange={(e) => setSubPass(e.target.value)}
                  className="min-h-[46px] w-full rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3.5 pr-12 text-[16px] text-white focus:border-[#FDB71A] focus:outline-none"
                  placeholder="Ejemplo2026"
                  required
                />
                <button
                  type="button"
                  onClick={() => setSubShowPass((s) => !s)}
                  className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-[8px] text-[#878A8F] hover:text-white"
                  aria-label={subShowPass ? 'Ocultar clave' : 'Mostrar clave'}
                >
                  {subShowPass ? <EyeOff className="h-4 w-4" strokeWidth={1.75} /> : <Eye className="h-4 w-4" strokeWidth={1.75} />}
                </button>
              </div>
            </div>
          </div>

          {subErr && (
            <p className="mt-4 rounded-[8px] bg-[#B91C1C]/20 px-3 py-2 text-[13px] font-medium text-[#FCA5A5]">
              {subErr}
            </p>
          )}

          <button
            type="submit"
            className="mt-6 flex min-h-[48px] w-full items-center justify-center rounded-[8px] bg-[#EE3124] px-6 text-[16px] font-semibold text-white transition-colors hover:bg-[#C9251A]"
          >
            Enviar solicitud
          </button>
        </form>
      </div>
    );
  }

  // --- Estado posterior al registro: Cuenta pendiente ---
  if (accessStep === 'cuenta-pendiente') {
    return (
      <div className="be-slant-pattern flex min-h-screen items-center justify-center bg-black px-4 py-8">
        <div className="w-full max-w-md rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-6 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#B45309]/25 text-[#FDB71A]">
            <Clock className="h-7 w-7" strokeWidth={1.75} />
          </div>
          <h1 className="font-display mt-4 text-[30px] font-extrabold text-white">
            Cuenta pendiente
          </h1>
          <p className="mt-2 text-[14px] leading-relaxed text-[#C7C9C8]">
            Tu solicitud de subdistribuidor está en revisión por el equipo de Baterías Ecuador.
          </p>

          {pendingSubdistributor && (
            <div className="mt-5 space-y-2 rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] p-4 text-left text-[13px]">
              <p className="flex justify-between gap-2">
                <span className="text-[#878A8F]">Solicitante</span>
                <span className="font-semibold text-white">{pendingSubdistributor.fullName}</span>
              </p>
              <p className="flex justify-between gap-2">
                <span className="text-[#878A8F]">Cédula</span>
                <span className="font-medium text-white tabular-nums">{pendingSubdistributor.cedula}</span>
              </p>
              <p className="flex justify-between gap-2">
                <span className="text-[#878A8F]">Código</span>
                <span className="font-medium text-[#FDB71A]">{pendingSubdistributor.code}</span>
              </p>
              <p className="flex justify-between gap-2">
                <span className="text-[#878A8F]">Distribuidor</span>
                <span className="truncate font-medium text-[#C7C9C8]">{pendingSubdistributor.distributor}</span>
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={() => setAccessStep('login')}
            className="mt-6 flex min-h-[48px] w-full items-center justify-center rounded-[8px] bg-[#EE3124] px-6 text-[16px] font-semibold text-white hover:bg-[#C9251A]"
          >
            Volver al inicio de sesión
          </button>
        </div>
      </div>
    );
  }

  // --- Pantalla 5: Cuenta eliminada ---
  if (accessStep === 'cuenta-eliminada') {
    return (
      <div className="be-slant-pattern flex min-h-screen items-center justify-center bg-black px-4 py-8">
        <div className="w-full max-w-md rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-6 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#B91C1C]/20 text-[#FCA5A5]">
            <Trash2 className="h-7 w-7" strokeWidth={1.75} />
          </div>
          <h1 className="font-display mt-4 text-[30px] font-extrabold text-white">
            Cuenta eliminada
          </h1>
          <p className="mt-2 text-[14px] leading-relaxed text-[#C7C9C8]">
            Se ha procesado tu solicitud de eliminación de cuenta en el prototipo. Puedes volver a ingresar en cualquier momento para probar otro perfil.
          </p>
          <button
            type="button"
            onClick={() => setAccessStep('login')}
            className="mt-6 flex min-h-[48px] w-full items-center justify-center rounded-[8px] bg-[#EE3124] px-6 text-[16px] font-semibold text-white hover:bg-[#C9251A]"
          >
            Volver al login
          </button>
        </div>
      </div>
    );
  }

  // --- Pantalla 1: Login ---
  return (
    <div className="grid min-h-screen bg-black lg:grid-cols-12">
      {/* Portada escritorio con logo-cuadrado.png y eslogan oficial */}
      <div className="relative hidden flex-col items-center justify-center overflow-hidden border-r border-[#2A2A2F] bg-[#121214] p-10 lg:col-span-6 lg:flex">
        <div className="be-slant-pattern absolute inset-0" aria-hidden="true" />
        <div className="relative z-10 flex max-w-md flex-col items-center text-center">
          <BrandLogo
            variant="cuadrado"
            className="w-64 rounded-[14px] shadow-2xl shadow-black/60 xl:w-72"
            alt="Baterías Ecuador"
          />
          <p className="mt-8 text-[28px] font-extrabold tracking-tight text-white">
            La potencia del Ecuador
          </p>
          <p className="mt-3 text-[15px] leading-relaxed text-[#C7C9C8]">
            Registra garantías con código QR, acumula puntos en cada venta, canjea premios y gestiona metas del Club de la Energía desde un solo lugar.
          </p>
          <div className="mt-8 flex items-center gap-6 border-t border-[#2A2A2F] pt-6 text-[13px] text-[#878A8F]">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#FDB71A]" strokeWidth={1.75} />
              <span>Garantías QR</span>
            </div>
            <div className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-[#FDB71A]" strokeWidth={1.75} />
              <span>Datos ficticios</span>
            </div>
          </div>
        </div>
      </div>

      {/* Formulario login */}
      <div className="be-slant-pattern flex flex-col items-center justify-center px-4 py-8 sm:px-8 lg:col-span-6">
        <div className="w-full max-w-md">
          {/* Logo móvil */}
          <div className="mb-6 flex flex-col items-center text-center lg:items-start lg:text-left">
            <BrandLogo variant="horizontal-color" className="h-11 w-auto" />
            <p className="mt-3 text-[15px] font-extrabold text-[#FDB71A] lg:hidden">
              La potencia del Ecuador
            </p>
            <h1 className="font-display mt-4 text-[36px] font-extrabold leading-none text-white">
              Club de la Energía
            </h1>
            <p className="mt-2 text-[14px] text-[#878A8F]">
              Inicia sesión con tu cédula y clave para continuar.
            </p>
          </div>

          <form
            onSubmit={handleLoginSubmit}
            className="rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-5 sm:p-6"
          >
            <div className="space-y-4">
              <div>
                <label htmlFor="login-ced" className="mb-1.5 block text-[13px] font-medium text-[#C7C9C8]">
                  Cédula
                </label>
                <input
                  id="login-ced"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={cedula}
                  onChange={(e) => setCedula(e.target.value.replace(/\D/g, ''))}
                  placeholder="0999001122"
                  className="min-h-[48px] w-full rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3.5 text-[16px] text-white tabular-nums placeholder:text-[#878A8F] focus:border-[#FDB71A] focus:outline-none"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="login-pass" className="text-[13px] font-medium text-[#C7C9C8]">
                    Clave
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotOpen(true);
                      setForgotSent(false);
                      setForgotCedula(cedula);
                    }}
                    className="text-[13px] font-medium text-[#FDB71A] hover:underline"
                  >
                    Olvidé mi clave
                  </button>
                </div>
                <div className="relative">
                  <input
                    id="login-pass"
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Ingresa tu clave"
                    className="min-h-[48px] w-full rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3.5 pr-12 text-[16px] text-white placeholder:text-[#878A8F] focus:border-[#FDB71A] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-[8px] text-[#878A8F] hover:text-white"
                    aria-label={showPass ? 'Ocultar clave' : 'Mostrar clave'}
                  >
                    {showPass ? (
                      <EyeOff className="h-4 w-4" strokeWidth={1.75} />
                    ) : (
                      <Eye className="h-4 w-4" strokeWidth={1.75} />
                    )}
                  </button>
                </div>
              </div>
            </div>

            {loginError && (
              <p className="mt-3 rounded-[8px] bg-[#B91C1C]/20 px-3 py-2 text-[13px] font-medium text-[#FCA5A5]">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              className="mt-5 flex min-h-[48px] w-full items-center justify-center rounded-[8px] bg-[#EE3124] px-6 text-[16px] font-semibold text-white transition-colors hover:bg-[#C9251A]"
            >
              Ingresar (flujo primer ingreso)
            </button>

            <button
              type="button"
              onClick={() => loginAsRole(selectedRole, true)}
              className="mt-2.5 flex min-h-[44px] w-full items-center justify-center rounded-[8px] bg-[#FDB71A] px-5 text-[15px] font-semibold text-black transition-colors hover:bg-[#e5a616]"
            >
              Entrar directo como {ROLE_META[selectedRole].label}
            </button>
          </form>

          {/* Selector "Entrar como" para prototipo */}
          <div className="mt-5 rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-4">
            <p className="text-[12px] font-semibold tracking-wide text-[#878A8F]">
              Entrar como (selector de prototipo)
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {ALL_ROLES.map((role) => {
                const active = selectedRole === role;
                return (
                  <button
                    key={role}
                    type="button"
                    onClick={() => handleRoleSelect(role)}
                    className={`min-h-[42px] rounded-[8px] border px-3 text-[13px] font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'border-[#EE3124] bg-[#EE3124] text-white'
                        : 'border-[#2A2A2F] bg-[#1C1C20] text-[#C7C9C8] hover:border-[#878A8F] hover:text-white'
                    }`}
                  >
                    {ROLE_META[role].label}
                  </button>
                );
              })}
            </div>
            <p className="mt-3 text-[12px] text-[#878A8F]">
              {ROLE_META[selectedRole].shortDesc}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setAccessStep('registro-subdistribuidor')}
            className="mt-4 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[8px] border border-[#2A2A2F] bg-[#121214] px-4 text-[14px] font-medium text-white hover:bg-[#1C1C20]"
          >
            <UserPlus className="h-4 w-4 text-[#FDB71A]" strokeWidth={1.75} />
            <span>¿Eres subdistribuidor nuevo? Regístrate aquí</span>
          </button>
        </div>
      </div>

      {/* Modal Olvidé mi clave */}
      {forgotOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Recuperar clave"
          onClick={() => setForgotOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <h2 className="font-display text-[24px] font-bold text-white">Recuperar clave</h2>
              <button
                type="button"
                onClick={() => setForgotOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-[8px] text-[#878A8F] hover:bg-[#1C1C20] hover:text-white"
                aria-label="Cerrar"
              >
                <X className="h-5 w-5" strokeWidth={1.75} />
              </button>
            </div>

            {forgotSent ? (
              <div className="mt-4 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-[#15803D]" strokeWidth={1.75} />
                <p className="mt-3 text-[14px] text-[#C7C9C8]">
                  Enviamos un código temporal simulado al correo y celular registrados para la cédula{' '}
                  <span className="font-semibold text-white tabular-nums">{forgotCedula}</span>.
                </p>
                <button
                  type="button"
                  onClick={() => setForgotOpen(false)}
                  className="mt-5 min-h-[44px] w-full rounded-[8px] bg-[#EE3124] text-[15px] font-semibold text-white"
                >
                  Entendido
                </button>
              </div>
            ) : (
              <div className="mt-4">
                <p className="text-[13px] text-[#878A8F]">
                  Ingresa tu número de cédula para recibir instrucciones de restablecimiento.
                </p>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={forgotCedula}
                  onChange={(e) => setForgotCedula(e.target.value.replace(/\D/g, ''))}
                  placeholder="0999001122"
                  className="mt-3 min-h-[46px] w-full rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3.5 text-[16px] text-white tabular-nums focus:border-[#FDB71A] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!/^\d{10}$/.test(forgotCedula)) {
                      notify('Ingresa una cédula de 10 dígitos.', 'warning');
                      return;
                    }
                    setForgotSent(true);
                  }}
                  className="mt-4 min-h-[46px] w-full rounded-[8px] bg-[#EE3124] text-[15px] font-semibold text-white hover:bg-[#C9251A]"
                >
                  Enviar instrucciones
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
