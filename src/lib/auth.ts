import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import type { NextRequest } from 'next/server';

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'roomandjob-super-secret-jwt-key-2026-nepal-first-secure-token'
);

export const SESSION_COOKIE_NAME = 'roomandjob_session';

export interface UserSession {
  userId: string;
  phone: string;
  name?: string | null;
  role: string;
  plan: string;
  isStudentVerified: boolean;
}

export async function createSessionToken(payload: UserSession): Promise<string> {
  return await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(process.env.JWT_EXPIRES_IN || '30d')
    .sign(JWT_SECRET);
}

export async function verifySessionToken(token: string): Promise<UserSession | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as unknown as UserSession;
  } catch (error) {
    return null;
  }
}

export async function getSession(): Promise<UserSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return await verifySessionToken(token);
}

export interface EmailVerifyPayload {
  userId: string;
  email: string;
  purpose: 'EMAIL_VERIFY';
}

export async function createEmailVerifyToken(userId: string, email: string): Promise<string> {
  return await new SignJWT({
    userId,
    email: email.trim().toLowerCase(),
    purpose: 'EMAIL_VERIFY',
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('24h')
    .sign(JWT_SECRET);
}

export async function verifyEmailVerifyToken(token: string): Promise<EmailVerifyPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    if (
      payload?.purpose !== 'EMAIL_VERIFY' ||
      typeof payload.userId !== 'string' ||
      typeof payload.email !== 'string'
    ) {
      return null;
    }
    return payload as unknown as EmailVerifyPayload;
  } catch {
    return null;
  }
}

export function isHttpsRequest(req: NextRequest): boolean {
  return (
    req.headers.get('x-forwarded-proto') === 'https' ||
    req.nextUrl.protocol === 'https:'
  );
}

export function getRequestOrigin(req: NextRequest): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, '');
  }
  const proto =
    req.headers.get('x-forwarded-proto')?.split(',')[0].trim() ||
    req.nextUrl.protocol.replace(':', '') ||
    'https';
  const host =
    req.headers.get('x-forwarded-host')?.split(',')[0].trim() ||
    req.headers.get('host') ||
    req.nextUrl.host;
  return host ? `${proto}://${host}` : 'https://roomandjob.com';
}
