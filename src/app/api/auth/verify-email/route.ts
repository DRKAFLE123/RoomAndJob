import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession, verifyEmailVerifyToken } from '@/lib/auth';

async function verifyUserByToken(token: string) {
  const payload = await verifyEmailVerifyToken(token);
  if (!payload) {
    return NextResponse.json(
      { error: 'Verification link is invalid or has expired. Please request a fresh verification link from your dashboard.' },
      { status: 400 }
    );
  }

  const user: any = await (prisma.user as any).findFirst({
    where: {
      OR: [
        { id: payload.userId },
        { email: { equals: payload.email, mode: 'insensitive' } },
      ],
    },
    select: { id: true, email: true, name: true, isEmailVerified: true },
  });

  if (!user) {
    return NextResponse.json({ error: 'Account not found for this verification link.' }, { status: 404 });
  }

  if (!user.isEmailVerified) {
    await (prisma.user as any).update({
      where: { id: user.id },
      data: { isEmailVerified: true },
    });
  }

  return NextResponse.json({
    success: true,
    verified: true,
    email: user.email || payload.email,
    name: user.name,
    message: `Gmail (${user.email || payload.email}) verified successfully!`,
  });
}

// GET /api/auth/verify-email?token=...
export async function GET(req: NextRequest) {
  try {
    const token = req.nextUrl.searchParams.get('token')?.trim();
    if (!token) {
      return NextResponse.json({ error: 'Verification token is missing.' }, { status: 400 });
    }
    return await verifyUserByToken(token);
  } catch (error: any) {
    console.error('[Verify Email GET Error]', error);
    return NextResponse.json({ error: error.message || 'Verification failed.' }, { status: 500 });
  }
}

// POST /api/auth/verify-email ({ token } or { email?, code })
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const token = typeof body.token === 'string' ? body.token.trim() : '';
    if (token) {
      return await verifyUserByToken(token);
    }

    const session = await getSession();
    const rawEmail = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const code = typeof body.code === 'string' ? body.code.trim() : '';

    if (!code || code.length < 6) {
      return NextResponse.json({ error: 'Please enter the 6-digit verification code from your Gmail.' }, { status: 400 });
    }

    let targetEmail = rawEmail;
    if (!targetEmail && session?.userId) {
      const u: any = await (prisma.user as any).findUnique({
        where: { id: session.userId },
        select: { email: true },
      });
      targetEmail = u?.email?.toLowerCase() || '';
    }

    if (!targetEmail) {
      return NextResponse.json({ error: 'Email address is required to verify code.' }, { status: 400 });
    }

    const otpRecord = await (prisma.otpVerification as any).findFirst({
      where: {
        email: targetEmail,
        code,
        verified: false,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!otpRecord) {
      return NextResponse.json(
        { error: 'Invalid or expired 6-digit verification code. Please request a fresh link or code.' },
        { status: 400 }
      );
    }

    await prisma.otpVerification.update({
      where: { id: otpRecord.id },
      data: { verified: true },
    });

    const user: any = await (prisma.user as any).findFirst({
      where: { email: { equals: targetEmail, mode: 'insensitive' } },
      select: { id: true, email: true, name: true },
    });

    if (!user) {
      return NextResponse.json({ error: 'No account found with that Gmail address.' }, { status: 404 });
    }

    await (prisma.user as any).update({
      where: { id: user.id },
      data: { isEmailVerified: true },
    });

    return NextResponse.json({
      success: true,
      verified: true,
      email: user.email || targetEmail,
      name: user.name,
      message: `Gmail (${user.email || targetEmail}) verified successfully!`,
    });
  } catch (error: any) {
    console.error('[Verify Email POST Error]', error);
    return NextResponse.json({ error: error.message || 'Verification failed.' }, { status: 500 });
  }
}
