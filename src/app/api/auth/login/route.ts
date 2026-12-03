import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyPassword, hashPassword } from '@/lib/password';
import { createSessionToken, SESSION_COOKIE_NAME } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    const rawIdentifier = typeof email === 'string' ? email.trim() : '';
    const cleanIdentifier = rawIdentifier.toLowerCase();
    const compactPhone = rawIdentifier.replace(/[\s()-]+/g, '');
    if (!cleanIdentifier || !password || typeof password !== 'string') {
      return NextResponse.json(
        { error: 'Gmail or mobile number and password are required.' },
        { status: 400 }
      );
    }

    const phoneCandidates = Array.from(
      new Set(
        [
          compactPhone,
          /^(9[678]\d{8})$/.test(compactPhone) ? `+977${compactPhone}` : null,
          /^\+977(9[678]\d{8})$/.test(compactPhone) ? compactPhone.replace(/^\+977/, '') : null,
        ].filter(Boolean) as string[]
      )
    );

    // Lookup user by email (case-insensitive) or phone number
    const user: any = await (prisma.user as any).findFirst({
      where: {
        OR: [
          { email: { equals: cleanIdentifier, mode: 'insensitive' } },
          ...phoneCandidates.map((p) => ({ phone: p })),
        ],
      },
      include: {
        wallet: {
          select: {
            balance: true,
            pendingBalance: true,
          },
        },
      },
    });

    if (!user || !user.password) {
      return NextResponse.json(
        { error: 'Invalid email or password. Please check your credentials or register.' },
        { status: 401 }
      );
    }

    const isPasswordValid = verifyPassword(password, user.password);
    if (!isPasswordValid) {
      return NextResponse.json(
        { error: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    // Auto-upgrade legacy plaintext passwords to scrypt hashes on successful login
    if (!user.password.includes(':')) {
      try {
        await (prisma.user as any).update({
          where: { id: user.id },
          data: { password: hashPassword(password) },
        });
      } catch {}
    }

    const sanitizedUser = {
      id: user.id,
      phone: user.phone,
      email: user.email,
      name: user.name,
      role: user.role,
      posterRole: user.posterRole ?? null,
      plan: user.plan,
      isPhoneVerified: user.isPhoneVerified,
      isEmailVerified: Boolean(user.isEmailVerified),
      isStudentVerified: user.isStudentVerified,
      college: user.college,
      rating: user.rating,
      dealsCompleted: user.dealsCompleted,
      avatarUrl: user.avatarUrl,
      wallet: user.wallet || { balance: 0, pendingBalance: 0 },
    };

    const token = await createSessionToken({
      userId: sanitizedUser.id,
      phone: sanitizedUser.phone,
      name: sanitizedUser.name,
      role: sanitizedUser.role,
      plan: sanitizedUser.plan,
      isStudentVerified: sanitizedUser.isStudentVerified,
    });

    const response = NextResponse.json({
      success: true,
      user: sanitizedUser,
    });

    const isHttps =
      req.headers.get('x-forwarded-proto') === 'https' || req.nextUrl.protocol === 'https:';

    response.cookies.set({
      name: SESSION_COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: isHttps,
      sameSite: 'lax',
      path: '/',
      maxAge: 30 * 24 * 60 * 60,
    });

    return response;
  } catch (error: any) {
    console.error('[Login Error]', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
