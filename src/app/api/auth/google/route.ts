import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { createSessionToken, SESSION_COOKIE_NAME, isHttpsRequest } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const { email, name, avatarUrl, googleId, phone } = await req.json();

    if (!email && !googleId) {
      return NextResponse.json({ error: 'Google authentication details missing' }, { status: 400 });
    }

    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const cleanPhone = typeof phone === 'string' ? phone.trim().replace(/[\s()-]+/g, '') : '';

    // Lookup existing user by googleId or email (case-insensitive)
    let existingUser: any = null;
    try {
      const conditions: any[] = [];
      if (googleId) conditions.push({ googleId });
      if (cleanEmail) conditions.push({ email: { equals: cleanEmail, mode: 'insensitive' } });

      if (conditions.length > 0) {
        existingUser = await (prisma.user as any).findFirst({
          where: { OR: conditions },
          include: {
            wallet: {
              select: { balance: true, pendingBalance: true },
            },
          },
        });
      }
    } catch (e) {
      console.warn('DB lookup note in google auth:', e);
    }

    // If user submitted their compulsory mobile number directly (no OTP step), save/link now
    if (!existingUser && cleanPhone) {
      const isNepal = /^(?:\+977)?(9[678]\d{8})$/.test(cleanPhone);
      const isInternational = /^\+[1-9]\d{6,14}$/.test(cleanPhone);
      if (!isNepal && !isInternational) {
        return NextResponse.json(
          { error: 'Please enter a valid mobile number (e.g. +97798XXXXXXXX).' },
          { status: 400 }
        );
      }

      const existingByPhone: any = await (prisma.user as any).findUnique({
        where: { phone: cleanPhone },
        include: { wallet: { select: { balance: true, pendingBalance: true } } },
      });

      if (existingByPhone) {
        existingUser = await (prisma.user as any).update({
          where: { id: existingByPhone.id },
          data: {
            ...(cleanEmail && !existingByPhone.email ? { email: cleanEmail, isEmailVerified: true } : {}),
            ...(googleId && !existingByPhone.googleId ? { googleId } : {}),
            ...(name && !existingByPhone.name ? { name } : {}),
            ...(avatarUrl && !existingByPhone.avatarUrl ? { avatarUrl } : {}),
          },
          include: { wallet: { select: { balance: true, pendingBalance: true } } },
        });
      } else {
        existingUser = await (prisma.user as any).create({
          data: {
            phone: cleanPhone,
            email: cleanEmail || null,
            googleId: googleId || null,
            name: name?.trim() || `User ${cleanPhone.slice(-4)}`,
            avatarUrl: avatarUrl || null,
            posterRole: null,
            rating: 0,
            dealsCompleted: 0,
            isPhoneVerified: false,
            isEmailVerified: Boolean(cleanEmail),
            isStudentVerified: false,
            role: 'USER',
            plan: 'FREE',
            wallet: { create: { balance: 0, pendingBalance: 0 } },
          },
          include: { wallet: { select: { balance: true, pendingBalance: true } } },
        });
      }
    } else if (existingUser && !existingUser.phone && cleanPhone) {
      existingUser = await (prisma.user as any).update({
        where: { id: existingUser.id },
        data: { phone: cleanPhone },
        include: { wallet: { select: { balance: true, pendingBalance: true } } },
      });
    }

    // If user exists and has a compulsory mobile number: log them in immediately
    if (existingUser && existingUser.phone) {
      try {
        await (prisma.user as any).update({
          where: { id: existingUser.id },
          data: {
            ...(googleId && !existingUser.googleId ? { googleId } : {}),
            ...(avatarUrl && !existingUser.avatarUrl ? { avatarUrl } : {}),
            isEmailVerified: true,
          },
        });
      } catch {}

      const token = await createSessionToken({
        userId: existingUser.id,
        phone: existingUser.phone,
        name: existingUser.name,
        role: existingUser.role,
        plan: existingUser.plan,
        isStudentVerified: existingUser.isStudentVerified,
      });

      const sanitizedUser = {
        id: existingUser.id,
        phone: existingUser.phone,
        email: existingUser.email || cleanEmail,
        name: existingUser.name,
        role: existingUser.role,
        posterRole: existingUser.posterRole ?? null,
        plan: existingUser.plan,
        isPhoneVerified: existingUser.isPhoneVerified,
        isEmailVerified: true,
        isStudentVerified: existingUser.isStudentVerified,
        college: existingUser.college,
        rating: existingUser.rating,
        dealsCompleted: existingUser.dealsCompleted,
        avatarUrl: existingUser.avatarUrl || avatarUrl || null,
        wallet: existingUser.wallet || { balance: 0, pendingBalance: 0 },
      };

      const response = NextResponse.json({
        success: true,
        user: sanitizedUser,
        needsPhone: false,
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
    }

    // Ask for compulsory mobile number once (no OTP sent)
    return NextResponse.json({
      success: true,
      needsPhone: true,
      googleUser: {
        email: cleanEmail,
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
