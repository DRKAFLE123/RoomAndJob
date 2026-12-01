import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hashPassword } from '@/lib/password';
import { createSessionToken, SESSION_COOKIE_NAME } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const { name, email, phone, password, code } = await req.json();

    const cleanName = typeof name === 'string' ? name.trim() : '';
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const cleanPhone = typeof phone === 'string' ? phone.trim().replace(/[\s()-]+/g, '') : '';
    const cleanCode = typeof code === 'string' ? code.trim() : '';

    if (!cleanName || !cleanEmail || !cleanPhone || !password || !cleanCode) {
      return NextResponse.json(
        { error: 'All registration details and the 6-digit Gmail OTP are required.' },
        { status: 400 }
      );
    }

    // 1. Validate OTP record in DB
    const otpRecord = await (prisma.otpVerification as any).findFirst({
      where: {
        email: cleanEmail,
        code: cleanCode,
        verified: false,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!otpRecord) {
      return NextResponse.json(
        { error: 'Invalid or expired verification code. Please check your Gmail or request a new code.' },
        { status: 400 }
      );
    }

    // Double check uniqueness before creating user
    const duplicateUser = await (prisma.user as any).findFirst({
      where: {
        OR: [
          { email: { equals: cleanEmail, mode: 'insensitive' } },
          { phone: cleanPhone },
        ],
      },
      select: { id: true, email: true, phone: true },
    });

    if (duplicateUser) {
      return NextResponse.json(
        {
          error:
            duplicateUser.phone === cleanPhone
              ? 'This mobile number is already registered.'
              : 'This Gmail address is already registered.',
        },
        { status: 409 }
      );
    }

    // 2. Mark OTP as used
    await prisma.otpVerification.update({
      where: { id: otpRecord.id },
      data: { verified: true },
    });

    // 3. Create user with hashed password & verified email (posterRole stays null until first post)
    const passwordHash = hashPassword(password);

    const createdUser: any = await (prisma.user as any).create({
      data: {
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        password: passwordHash,
        role: 'USER',
        posterRole: null,
        plan: 'FREE',
        rating: 0,
        dealsCompleted: 0,
        isEmailVerified: true,
        isPhoneVerified: false,
        isStudentVerified: false,
        wallet: {
          create: {
            balance: 0,
            pendingBalance: 0,
          },
        },
      },
      select: {
        id: true,
        phone: true,
        email: true,
        name: true,
        role: true,
        posterRole: true,
        plan: true,
        isPhoneVerified: true,
        isEmailVerified: true,
        isStudentVerified: true,
        college: true,
        rating: true,
        dealsCompleted: true,
        avatarUrl: true,
        wallet: {
          select: {
            balance: true,
            pendingBalance: true,
          },
        },
      },
    });

    // 4. Create JWT Session cookie
    const token = await createSessionToken({
      userId: createdUser.id,
      phone: createdUser.phone,
      name: createdUser.name,
      role: createdUser.role,
      plan: createdUser.plan,
      isStudentVerified: createdUser.isStudentVerified,
    });

    const response = NextResponse.json({
      success: true,
      user: createdUser,
    });

    response.cookies.set({
      name: SESSION_COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 30 * 24 * 60 * 60,
    });

    return response;
  } catch (error: any) {
    console.error('[Register Verify Error]', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
