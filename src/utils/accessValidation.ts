export const GENERIC_LOGIN_ERROR =
  'Credenciales inválidas. Verifica tu cédula o RUC y tu clave.';

export function isValidCedulaOrRuc(value: string): boolean {
  const clean = value.trim();
  return /^\d{10}$/.test(clean) || /^\d{13}$/.test(clean);
}

export function isValidOptionalPassword(value: string): boolean {
  if (value.length === 0) {
    return true;
  }
  return value.length >= 8 && /[A-Za-z]/.test(value) && /\d/.test(value);
}

export interface CompleteProfileValidationInput {
  phone: string;
  email: string;
  birthDate: string;
  newPassword: string;
  acceptTerms: boolean;
  acceptCommunications: boolean;
  acceptDataTreatment: boolean;
}

export function validateCompleteProfile(
  input: CompleteProfileValidationInput
): string | null {
  if (!/^09\d{8}$/.test(input.phone.trim())) {
    return 'El celular debe tener 10 dígitos e iniciar en 09.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) {
    return 'Ingresa un correo electrónico válido.';
  }
  if (!input.birthDate) {
    return 'Selecciona tu fecha de nacimiento.';
  }
  if (!isValidOptionalPassword(input.newPassword)) {
    return 'La nueva clave debe tener al menos 8 caracteres, incluyendo letras y números.';
  }
  if (!input.acceptTerms || !input.acceptCommunications || !input.acceptDataTreatment) {
    return 'Debes aceptar las tres casillas obligatorias para continuar.';
  }
  return null;
}
