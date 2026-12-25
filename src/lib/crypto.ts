import 'server-only';
import crypto from 'node:crypto';
import { promisify } from 'node:util';
import { getHashPepper } from '@/lib/env';

const scryptAsync = promisify(crypto.scrypt);

const SLUG_ALPHABET = 'abcdefghijkmnpqrstuvwxyz23456789';
const RECEIPT_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const FIVE_MINUTES_MS = 5 * 60 * 1000;
const PIN_SCRYPT_KEYLEN = 64;
const PIN_SALT_HEX_REGEX = /^[a-fA-F0-9]{32}$/;
const PIN_HASH_HEX_REGEX = /^[a-fA-F0-9]{128}$/;
const ADMIN_HASH_HEX_REGEX = /^[a-fA-F0-9]{64}$/;

function randomFromAlphabet(alphabet: string, length: number): string {
  const bytes = crypto.randomBytes(length);
  let out = '';
  for (let i = 0; i < length; i += 1) {
    out += alphabet[bytes[i] % alphabet.length];
  }
  return out;
}

/**
 * Generates a URL-safe random room slug (e.g., "k7m3p9x2").
 */
export function generateSlug(length = 8): string {
  return randomFromAlphabet(SLUG_ALPHABET, length);
}

/**
 * Generates a high-entropy secret admin token to be returned once on room creation.
 */
export function generateAdminToken(): string {
  return crypto.randomBytes(32).toString('base64url');
}

/**
 * Computes the SHA-256 hex digest of an admin token for storage in DB 1.
 */
export function hashAdminToken(token: string): string {
  return crypto.createHash('sha256').update(token, 'utf8').digest('hex');
}

/**
 * Constant-time verification of a plaintext admin token against its stored SHA-256 hex hash.
 */
export function verifyAdminToken(token: string, storedHash: string): boolean {
  if (!token || !storedHash || !ADMIN_HASH_HEX_REGEX.test(storedHash)) return false;
  const candidateHex = hashAdminToken(token);
  const a = Buffer.from(candidateHex, 'hex');
  const b = Buffer.from(storedHash, 'hex');
  if (a.length === 0 || a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * Generates a per-room random salt for duplicate-prevention hashing.
 */
export function generateRoomSalt(): string {
  return crypto.randomBytes(16).toString('hex');
}

/**
 * Hashes a room access PIN using scrypt with a unique 16-byte random salt.
 */
export async function hashPin(pin: string): Promise<string> {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = (await scryptAsync(pin, salt, PIN_SCRYPT_KEYLEN)) as Buffer;
  return `${salt}:${derived.toString('hex')}`;
}

/**
 * Constant-time verification of a room access PIN against its stored scrypt hash.
 */
export async function verifyPin(pin: string, storedHash: string): Promise<boolean> {
  if (!pin || !storedHash) return false;
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!PIN_SALT_HEX_REGEX.test(salt) || !PIN_HASH_HEX_REGEX.test(expectedHex)) {
    return false;
  }

  const expected = Buffer.from(expectedHex, 'hex');
  if (expected.length !== PIN_SCRYPT_KEYLEN) return false;

  const derived = (await scryptAsync(pin, salt, PIN_SCRYPT_KEYLEN)) as Buffer;
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

/**
 * Computes a salted SHA-256 duplicate-prevention key using the global HASH_PEPPER and roomSalt.
 */
export function hashDuplicateKey(ipOrDevice: string, roomSalt: string): string {
  const pepper = getHashPepper();
  return crypto
    .createHash('sha256')
    .update(`${pepper}:${roomSalt}:${ipOrDevice}`, 'utf8')
    .digest('hex');
}

/**
 * Generates a voter verification receipt code in the format #VB-XXXX-XXXX.
 */
export function generateReceiptCode(): string {
  const part1 = randomFromAlphabet(RECEIPT_ALPHABET, 4);
  const part2 = randomFromAlphabet(RECEIPT_ALPHABET, 4);
  return `#VB-${part1}-${part2}`;
}

/**
 * Rounds a timestamp down to the nearest 5-minute window to prevent timing correlation
 * between DB 1 (Registry) and DB 2 (Secret Ballot Box).
 */
export function bucketTimestamp(date: Date = new Date()): Date {
  const ms = date.getTime();
  const bucketedMs = Math.floor(ms / FIVE_MINUTES_MS) * FIVE_MINUTES_MS;
  return new Date(bucketedMs);
}
