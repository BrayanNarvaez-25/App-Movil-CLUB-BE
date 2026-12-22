import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PROFILE_PRESETS } from '../data/seedData';
import { ROLE_META } from '../data/permissions';
import type { UserRole } from '../types';
import {
  GENERIC_LOGIN_ERROR,
  isValidCedulaOrRuc,
  validateCompleteProfile,
} from '../utils/accessValidation';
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
    notify,
  } = useApp();

  // Estado Login
  const [selectedRole, setSelectedRole] = useState<UserRole>('dependiente');
  const [cedula, setCedula] = useState(PROFILE_PRESETS.dependiente.cedula);
  const [password, setPassword] = useState('Energia2026');
  const [showPass, setShowPass] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSent, setForgotSent] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [failedAttempts, setFailedAttempts] = useState(0);
  const isAccountLocked = failedAttempts >= 3;

  // Estado Primer Ingreso
  const [acceptRules, setAcceptRules] = useState(false);
  const [acceptLopdp, setAcceptLopdp] = useState(false);

  // Estado Completar Datos
  const [phone, setPhone] = useState(user.phone);
  const [email, setEmail] = useState(user.email);
  const [birthDate, setBirthDate] = useState(user.birthDate);
  const [newPassword, setNewPassword] = useState('');
  const [showNewPass, setShowNewPass] = useState(false);
  const [acceptTermsStep2, setAcceptTermsStep2] = useState(false);
  const [acceptCommsStep2, setAcceptCommsStep2] = useState(false);
  const [acceptDataStep2, setAcceptDataStep2] = useState(false);
  const [profileErr, setProfileErr] = useState('');

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    setCedula(PROFILE_PRESETS[role].cedula);
    setLoginError('');
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isAccountLocked) {
      setLoginError('Cuenta bloqueada tras 3 intentos fallidos. Recupera tu clave por correo o desbloquea en demo.');
      return;
    }
    if (!isValidCedulaOrRuc(cedula) || password.trim().length < 6) {
      const nextAttempts = failedAttempts + 1;
      setFailedAttempts(nextAttempts);
      setLoginError(
        nextAttempts >= 3
          ? 'Cuenta bloqueada temporalmente por superar 3 intentos fallidos.'
          : `${GENERIC_LOGIN_ERROR} (Intento ${nextAttempts} de 3)`
      );
      return;
    }
    setFailedAttempts(0);
    setLoginError('');
    setPhone(PROFILE_PRESETS[selectedRole].phone);
    setEmail(PROFILE_PRESETS[selectedRole].email);
    setBirthDate(PROFILE_PRESETS[selectedRole].birthDate);
    setAcceptRules(false);
    setAcceptLopdp(false);
    setNewPassword('');
    setShowNewPass(false);
    setAcceptTermsStep2(false);
    setAcceptCommsStep2(false);
    setAcceptDataStep2(false);
    setProfileErr('');
    loginAsRole(selectedRole, false);
  };

  const handleCompleteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validateCompleteProfile({
      phone,
      email,
      birthDate,
      newPassword,
      acceptTerms: acceptTermsStep2,
      acceptCommunications: acceptCommsStep2,
      acceptDataTreatment: acceptDataStep2,
    });
    if (validationError) {
      setProfileErr(validationError);
      return;
    }
    setProfileErr('');
    completeProfile({ phone: phone.trim(), email: email.trim(), birthDate });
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

            <div>
              <label htmlFor="comp-new-pass" className="mb-1.5 block text-[13px] font-medium text-[#C7C9C8]">
                Nueva clave (opcional)
              </label>
              <div className="relative">
                <input
                  id="comp-new-pass"
                  type={showNewPass ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Mínimo 8 caracteres, letras y números"
                  className="min-h-[48px] w-full rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3.5 pr-12 text-[16px] text-white placeholder:text-[#878A8F] focus:border-[#FDB71A] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPass((v) => !v)}
                  className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-[8px] text-[#878A8F] hover:text-white"
                  aria-label={showNewPass ? 'Ocultar nueva clave' : 'Mostrar nueva clave'}
                >
                  {showNewPass ? (
                    <EyeOff className="h-4 w-4" strokeWidth={1.75} />
                  ) : (
                    <Eye className="h-4 w-4" strokeWidth={1.75} />
                  )}
                </button>
              </div>
              <p className="mt-1 text-[12px] text-[#878A8F]">
                Déjala vacía si prefieres mantener tu clave actual.
              </p>
            </div>

            <div className="space-y-2.5 pt-1">
              <label className="flex cursor-pointer items-start gap-3 rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] p-3.5 transition-colors hover:border-[#878A8F]">
                <input
                  type="checkbox"
                  checked={acceptTermsStep2}
                  onChange={(e) => setAcceptTermsStep2(e.target.checked)}
                  className="mt-0.5 h-5 w-5 shrink-0 accent-[#EE3124]"
                />
                <span className="text-[13px] leading-snug text-[#C7C9C8]">
                  Acepto los términos y condiciones del programa Club de la Energía.
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-3 rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] p-3.5 transition-colors hover:border-[#878A8F]">
                <input
                  type="checkbox"
                  checked={acceptCommsStep2}
                  onChange={(e) => setAcceptCommsStep2(e.target.checked)}
                  className="mt-0.5 h-5 w-5 shrink-0 accent-[#EE3124]"
                />
                <span className="text-[13px] leading-snug text-[#C7C9C8]">
                  Autorizo recibir comunicaciones, alertas y novedades del programa.
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-3 rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] p-3.5 transition-colors hover:border-[#878A8F]">
                <input
                  type="checkbox"
                  checked={acceptDataStep2}
                  onChange={(e) => setAcceptDataStep2(e.target.checked)}
                  className="mt-0.5 h-5 w-5 shrink-0 accent-[#EE3124]"
                />
                <span className="text-[13px] leading-snug text-[#C7C9C8]">
                  Autorizo el tratamiento de mis datos personales conforme a la LOPDP.
                </span>
              </label>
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
              disabled={!acceptTermsStep2 || !acceptCommsStep2 || !acceptDataStep2}
              className="flex min-h-[48px] flex-1 items-center justify-center rounded-[8px] bg-[#EE3124] px-6 text-[16px] font-semibold text-white transition-colors hover:bg-[#C9251A] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Confirmar e ingresar
            </button>
          </div>
        </form>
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
              Inicia sesión con tu cédula o RUC y clave para continuar.
            </p>
          </div>

          <form
            onSubmit={handleLoginSubmit}
            className="rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-5 sm:p-6"
          >
            <div className="space-y-4">
              <div>
                <label htmlFor="login-ced" className="mb-1.5 block text-[13px] font-medium text-[#C7C9C8]">
                  Cédula o RUC
                </label>
                <input
                  id="login-ced"
                  type="tel"
                  inputMode="numeric"
                  maxLength={13}
                  value={cedula}
                  onChange={(e) => setCedula(e.target.value.replace(/\D/g, ''))}
                  placeholder="0999001122 o 1790012345001"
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
                      setForgotEmail(PROFILE_PRESETS[selectedRole].email);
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
              <div className="mt-3 rounded-[8px] bg-[#B91C1C]/20 px-3 py-2 text-[13px] font-medium text-[#FCA5A5]">
                <p>{loginError}</p>
                {isAccountLocked && (
                  <button
                    type="button"
                    onClick={() => {
                      setFailedAttempts(0);
                      setLoginError('');
                    }}
                    className="mt-2 text-[12px] font-semibold text-[#FDB71A] underline"
                  >
                    Desbloquear cuenta (demo)
                  </button>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={isAccountLocked}
              className="mt-5 flex min-h-[48px] w-full items-center justify-center rounded-[8px] bg-[#EE3124] px-6 text-[16px] font-semibold text-white transition-colors hover:bg-[#C9251A] disabled:cursor-not-allowed disabled:opacity-40"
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
                  Enviamos un enlace temporal de restablecimiento únicamente a tu correo electrónico registrado:{' '}
                  <span className="font-semibold text-white">{forgotEmail}</span>.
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
                  La recuperación de clave se realiza únicamente por correo electrónico registrado.
                </p>
                <input
                  type="email"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="usuario@ejemplo.ec"
                  className="mt-3 min-h-[46px] w-full rounded-[8px] border border-[#2A2A2F] bg-[#1C1C20] px-3.5 text-[16px] text-white focus:border-[#FDB71A] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(forgotEmail.trim())) {
                      notify('Ingresa un correo electrónico válido.', 'warning');
                      return;
                    }
                    setForgotSent(true);
                  }}
                  className="mt-4 min-h-[46px] w-full rounded-[8px] bg-[#EE3124] text-[15px] font-semibold text-white hover:bg-[#C9251A]"
                >
                  Enviar enlace por correo
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
