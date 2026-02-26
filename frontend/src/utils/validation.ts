/**
 * Validation utilities for forms
 *
 * These functions return an error message string if validation fails,
 * or null if validation passes.
 */

/**
 * Validate username
 * Rules:
 * - Must be between 8 and 20 characters
 * - Cannot start or end with "." or "_"
 * - Cannot contain consecutive "." or "_" characters
 */
export function validateUsername(value: string): string | null {
  if (!value) {
    return 'Username is required';
  }

  if (value.length < 8 || value.length > 20) {
    return 'Username must be between 8 and 20 characters';
  }

  if (
    value.startsWith('_') ||
    value.endsWith('_') ||
    value.startsWith('.') ||
    value.endsWith('.')
  ) {
    return 'Username cannot start or end with "." or "_"';
  }

  if (/\.{2}|_{2}|\._|_\./.test(value)) {
    return 'Username cannot contain consecutive "." or "_" characters';
  }

  return null;
}

/**
 * Validate password
 * Rules:
 * - Must be at least 8 characters
 * - Must contain at least one special character
 */
export function validatePassword(value: string): string | null {
  if (!value) {
    return 'Password is required';
  }

  if (value.length < 8) {
    return 'Password must be at least 8 characters';
  }

  if (/^[a-zA-Z0-9]+$/.test(value)) {
    return 'Password must contain at least one special character';
  }

  return null;
}

/**
 * Validate that passwords match
 */
export function validatePasswordMatch(
  password: string,
  passwordConfirm: string
): string | null {
  if (password !== passwordConfirm) {
    return 'Passwords do not match';
  }

  return null;
}
