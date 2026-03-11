/**
 * Validación de NIF/NIE (España) e IBAN.
 */

const NIF_LETTERS = 'TRWAGMYFPDXBNJZSQVHLCKE';

/**
 * Normaliza NIF/NIE: quita espacios y convierte a mayúsculas.
 */
function normalizeNifNie(value: string): string {
  return value.replace(/\s/g, '').toUpperCase();
}

/**
 * Valida NIF (8 dígitos + 1 letra de control).
 */
function isValidNif(value: string): boolean {
  const match = value.match(/^(\d{8})([A-Z])$/);
  if (!match) return false;
  const num = parseInt(match[1], 10);
  const letter = match[2];
  return NIF_LETTERS[num % 23] === letter;
}

/**
 * Valida NIE (X/Y/Z + 7 dígitos + 1 letra de control).
 * Se sustituye X=0, Y=1, Z=2 y se aplica el mismo algoritmo que NIF.
 */
function isValidNie(value: string): boolean {
  const match = value.match(/^([XYZ])(\d{7})([A-Z])$/);
  if (!match) return false;
  const niePrefix = match[1];
  const numStr = match[2];
  const letter = match[3];
  const prefixNum = niePrefix === 'X' ? 0 : niePrefix === 'Y' ? 1 : 2;
  const num = parseInt(prefixNum + numStr, 10);
  return NIF_LETTERS[num % 23] === letter;
}

/**
 * Valida NIF o NIE (España).
 * Acepta con o sin espacios; la letra puede estar en mayúscula o minúscula.
 */
export function validateNifNie(value: string): { valid: boolean; error?: string } {
  const normalized = normalizeNifNie(value);
  if (normalized.length === 0) {
    return { valid: false, error: 'El NIF/NIE es obligatorio' };
  }
  if (isValidNif(normalized)) return { valid: true };
  if (isValidNie(normalized)) return { valid: true };
  if (/^\d{8}[A-Z]?$/i.test(normalized) || /^[XYZ]\d{7}[A-Z]?$/i.test(normalized)) {
    return { valid: false, error: 'Letra de control del NIF/NIE incorrecta' };
  }
  return {
    valid: false,
    error: 'Formato inválido. Use 8 dígitos + letra (NIF) o X/Y/Z + 7 dígitos + letra (NIE)',
  };
}

/**
 * Normaliza IBAN: quita espacios y prefijo "IBAN".
 */
function normalizeIban(value: string): string {
  return value.replace(/\s/g, '').replace(/^IBAN/i, '').toUpperCase();
}

/**
 * Convierte caracteres del IBAN a números para el módulo 97 (A=10, B=11, ..., Z=35).
 */
function ibanToNumber(iban: string): string {
  return iban.replace(/[A-Z]/g, (c) => String(c.charCodeAt(0) - 55));
}

/**
 * Valida IBAN español (ES + 22 dígitos = 24 caracteres) con comprobación módulo 97.
 * Si el valor está vacío se considera válido (campo opcional).
 */
export function validateIban(value: string): { valid: boolean; error?: string } {
  const normalized = normalizeIban(value);
  if (normalized.length === 0) return { valid: true };

  if (!/^ES\d{22}$/.test(normalized)) {
    return {
      valid: false,
      error: 'IBAN español: ES seguido de 22 dígitos (24 caracteres)',
    };
  }

  const rearranged = normalized.slice(4) + normalized.slice(0, 4);
  const numStr = ibanToNumber(rearranged);
  let remainder = 0;
  for (let i = 0; i < numStr.length; i += 7) {
    const chunk = remainder + numStr.slice(i, i + 7);
    remainder = parseInt(chunk, 10) % 97;
  }
  if (remainder !== 1) {
    return { valid: false, error: 'IBAN incorrecto (dígitos de control)' };
  }
  return { valid: true };
}
