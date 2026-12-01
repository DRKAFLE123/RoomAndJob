import crypto from 'crypto';

/**
 * Hash a plaintext password using scrypt with a random 16-byte salt.
 * Format: "<saltHex>:<derivedKeyHex>"
 */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derivedKey}`;
}

/**
 * Verify a password against a stored scrypt hash (or legacy plaintext fallback).
 */
export function verifyPassword(password: string, stored: string | null | undefined): boolean {
  if (!stored || !password) return false;

  // Scrypt format: "<32-hex-salt>:<128-hex-hash>"
  const parts = stored.split(':');
  if (parts.length === 2 && parts[0].length === 32 && parts[1].length === 128) {
    const [salt, keyHex] = parts;
    const keyBuffer = Buffer.from(keyHex, 'hex');
    const derivedBuffer = crypto.scryptSync(password, salt, 64);
    if (keyBuffer.length !== derivedBuffer.length) return false;
    return crypto.timingSafeEqual(keyBuffer, derivedBuffer);
  }

  // Legacy plaintext compatibility (e.g., seeded admin password)
  return stored === password;
}
