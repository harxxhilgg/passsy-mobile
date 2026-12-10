import * as Crypto from "expo-crypto";

export const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
export const NUMBERS = "0123456789";
export const SPECIALS = "!@#$%^&*()_+-=[]{}|;:,.<>?";
export const MIN_LENGTH = 6;
export const MAX_LENGTH = 100;
export const DEFAULT_LENGTH = 14;

export function buildCharset(withNumbers: boolean, withSpecials: boolean): string {
  return LETTERS + (withNumbers ? NUMBERS : "") + (withSpecials ? SPECIALS : "");
}

/**
 * Generates a cryptographically secure random password using the OS CSPRNG.
 */
export function generatePassword(
  length: number,
  withNumbers: boolean,
  withSpecials: boolean,
): string {
  const safeLength = Math.max(MIN_LENGTH, Math.min(MAX_LENGTH, Math.round(length)));
  const charset = buildCharset(withNumbers, withSpecials);
  const bytes = new Uint32Array(safeLength);
  Crypto.getRandomValues(bytes);

  let result = "";
  for (let i = 0; i < safeLength; i++) {
    result += charset.charAt(bytes[i] % charset.length);
  }
  return result;
}

/**
 * Calculates a strength score (0-100) based on length and character set variety.
 * Matches Passsy web app scoring.
 */
export function calcStrength(len: number, withNumbers: boolean, withSpecials: boolean): number {
  const lengthScore = Math.min(70, Math.round((len / 32) * 70));
  const charsetBonus = (withNumbers ? 15 : 0) + (withSpecials ? 15 : 0);
  return Math.min(100, lengthScore + charsetBonus);
}

/**
 * Calculates the strength score (0-100) of an existing password string.
 */
export function calcPasswordStrength(password: string): number {
  if (!password) return 0;

  const len = password.length;
  const lengthScore = Math.min(60, Math.round((len / 24) * 60));

  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[^a-zA-Z0-9]/.test(password);

  const diversityBonus =
    (hasLower ? 10 : 0) + (hasUpper ? 10 : 0) + (hasNumber ? 10 : 0) + (hasSpecial ? 10 : 0);

  return Math.min(100, lengthScore + diversityBonus);
}

export function getStrengthLabel(score: number): string {
  if (score < 30) return "Weak";
  if (score < 55) return "Fair";
  if (score < 75) return "Good";
  if (score < 90) return "Strong";
  return "Very strong";
}

export function getStrengthColor(score: number): string {
  if (score < 30) return "#ef4444";
  if (score < 55) return "#fb923c";
  if (score < 75) return "#facc15";
  if (score < 90) return "#a3e635";
  return "#10b981";
}
