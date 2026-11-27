import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { createSessionToken, SESSION_COOKIE_NAME } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const { email, name, avatarUrl, googleId } = await req.json();

    if (!email && !googleId) {
      return NextResponse.json({ error: 'Google authentication details missing' }, { status: 400 });
    }

    // Try finding existing user by name or registered details
    let existingUser = null;
    try {
      if (name) {
        existingUser = await prisma.user.findFirst({
          where: {
            name: { equals: name, mode: 'insensitive' },
          },
        });
      }
    } catch (e) {
      console.warn('DB lookup note in google auth:', e);
    }

    // If user already exists and has a verified phone number:
    if (existingUser && existingUser.phone && existingUser.isPhoneVerified) {
      const token = await createSessionToken({
        userId: existingUser.id,
        phone: existingUser.phone,
        name: existingUser.name,
        role: existingUser.role,
        plan: existingUser.plan,
        isStudentVerified: existingUser.isStudentVerified,
      });

      const response = NextResponse.json({
        success: true,
        user: existingUser,
        needsPhone: false,
      });

      response.cookies.set({
        name: SESSION_COOKIE_NAME,
        value: token,
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 30 * 24 * 60 * 60, // 30 days
      });

      return response;
    }

    // If new user or phone is not yet verified:
    // Compulsory mobile number linking is required!
    return NextResponse.json({
      success: true,
      needsPhone: true,
      googleUser: {
        email: email || '',
        name: name || '',
        avatarUrl: avatarUrl || '',
        googleId: googleId || '',
      },
    });
  } catch (error: any) {
    console.error('[Google Auth Error]', error);
    return NextResponse.json({ error: error.message || 'Google Auth Error' }, { status: 500 });
  }
}
