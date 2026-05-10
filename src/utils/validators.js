/**
 * Validates an email address format
 */
export function validateEmail(email) {
  if (!email) return { valid: false, message: 'Email is required' };
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!regex.test(email)) return { valid: false, message: 'Please enter a valid email address' };
  return { valid: true, message: '' };
}

/**
 * Validates a password and returns strength info
 * Returns: { valid, message, strength: 'weak' | 'medium' | 'strong' }
 */
export function validatePassword(password) {
  if (!password) return { valid: false, message: 'Password is required', strength: 'weak' };
  if (password.length < 8) return { valid: false, message: 'Password must be at least 8 characters', strength: 'weak' };

  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  let strength = 'weak';
  if (score >= 4) strength = 'strong';
  else if (score >= 2) strength = 'medium';

  return { valid: true, message: '', strength };
}

/**
 * Validates a display name
 */
export function validateName(name) {
  if (!name) return { valid: false, message: 'Name is required' };
  if (name.trim().length < 2) return { valid: false, message: 'Name must be at least 2 characters' };
  return { valid: true, message: '' };
}

/**
 * Validates that two passwords match
 */
export function validatePasswordMatch(password, confirmPassword) {
  if (!confirmPassword) return { valid: false, message: 'Please confirm your password' };
  if (password !== confirmPassword) return { valid: false, message: "Passwords don't match" };
  return { valid: true, message: '' };
}
