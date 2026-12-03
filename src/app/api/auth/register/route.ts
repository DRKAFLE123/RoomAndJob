import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hashPassword } from '@/lib/password';
import {
  createSessionToken,
  SESSION_COOKIE_NAME,
  isHttpsRequest,
} from '@/lib/auth';

/**
 * Direct registration + auto-login (OTP hidden for now):
 * Validates and saves Full Name, Gmail, Compulsory Mobile Number & Password,
 * logs the user in immediately, and saves Gmail/mobile for future logins.
 */
export async function POST(req: NextRequest) {
  try {
    const { name, email, phone, password, confirmPassword } = await req.json();

    const cleanName = typeof name === 'string' ? name.trim() : '';
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const cleanPhone = typeof phone === 'string' ? phone.trim().replace(/[\s()-]+/g, '') : '';

    if (!cleanName || cleanName.length < 2) {
      return NextResponse.json(
        { error: 'Please enter your full name (at least 2 characters).' },
        { status: 400 }
      );
    }

    const isGmail = /^[^\s@]+@(gmail\.com|googlemail\.com)$/i.test(cleanEmail);
    if (!isGmail) {
      return NextResponse.json(
        { error: 'Please enter a valid Gmail address (e.g. yourname@gmail.com).' },
        { status: 400 }
      );
    }

    const isNepal = /^(?:\+977)?(9[678]\d{8})$/.test(cleanPhone);
    const isInternational = /^\+[1-9]\d{6,14}$/.test(cleanPhone);
    if (!cleanPhone || (!isNepal && !isInternational)) {
      return NextResponse.json(
        { error: 'A valid mobile number is compulsory (e.g. +97798XXXXXXXX).' },
        { status: 400 }
      );
    }

    if (!password || typeof password !== 'string' || password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters long.' },
        { status: 400 }
      );
    }

    if (password !== confirmPassword) {
      return NextResponse.json(
        { error: 'Password and Confirm Password do not match.' },
        { status: 400 }
      );
    }

    // Check uniqueness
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
      const emailMatched =
        duplicateUser.email && duplicateUser.email.toLowerCase() === cleanEmail;
      return NextResponse.json(
        {
          error: emailMatched
            ? 'This Gmail address is already registered. Please log in instead.'
            : 'This mobile number is already registered with another account.',
        },
        { status: 409 }
      );
    }

    // Create user immediately (Gmail verification happens asynchronously via link/OTP)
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
        isEmailVerified: false,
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

    // Issue JWT session cookie immediately so the user is logged in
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
      message: 'Account created and saved! You are now logged in.',
    });

    response.cookies.set({
      name: SESSION_COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: isHttpsRequest(req),
      sameSite: 'lax',
      path: '/',
      maxAge: 30 * 24 * 60 * 60,
    });

    return response;
  } catch (error: any) {
    console.error('[Register Error]', error);
    return NextResponse.json({ error: error.message || 'Registration failed.' }, { status: 500 });
  }
}
