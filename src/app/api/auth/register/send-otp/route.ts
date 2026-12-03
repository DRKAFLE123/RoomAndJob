import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { sendGmailVerificationEmail } from '@/lib/mailer';
import { getRequestOrigin } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const { name, email, phone, password, confirmPassword } = await req.json();

    const cleanName = typeof name === 'string' ? name.trim() : '';
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const cleanPhone = typeof phone === 'string' ? phone.trim().replace(/[\s()-]+/g, '') : '';

    // 1. Validate required fields
    if (!cleanName || cleanName.length < 2) {
      return NextResponse.json({ error: 'Please enter your full name (at least 2 characters).' }, { status: 400 });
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

    // 2. Check if email or phone is already registered
    const existingByEmail = await (prisma.user as any).findFirst({
      where: { email: { equals: cleanEmail, mode: 'insensitive' } },
      select: { id: true },
    });
    if (existingByEmail) {
      return NextResponse.json(
        { error: 'This Gmail address is already registered. Please log in instead.' },
        { status: 409 }
      );
    }

    const existingByPhone = await prisma.user.findUnique({
      where: { phone: cleanPhone },
      select: { id: true },
    });
    if (existingByPhone) {
      return NextResponse.json(
        { error: 'This mobile number is already registered with another account.' },
        { status: 409 }
      );
    }

    // 3. Generate 6-digit OTP & store in DB (10 minutes validity)
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await (prisma.otpVerification as any).updateMany({
      where: { email: cleanEmail, verified: false },
      data: { verified: true },
    });

    await (prisma.otpVerification as any).create({
      data: {
        email: cleanEmail,
        phone: cleanPhone,
        purpose: 'REGISTER',
        code,
        expiresAt,
      },
    });

    // 4. Send OTP + link to user's Gmail (best-effort)
    const origin = getRequestOrigin(req);
    const mailResult = await sendGmailVerificationEmail({
      toEmail: cleanEmail,
      code,
      recipientName: cleanName,
      verifyUrl: `${origin}/dashboard`,
    });

    if (!mailResult.success) {
      return NextResponse.json(
        { error: mailResult.error || 'Failed to send verification code to your Gmail.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: mailResult.sentViaSmtp
        ? `Verification code sent to ${cleanEmail}`
        : `Verification code generated for ${cleanEmail}`,
      sentViaSmtp: mailResult.sentViaSmtp,
      ...(mailResult.devCode ? { devCode: mailResult.devCode } : {}),
    });
  } catch (error: any) {
    console.error('[Register Send OTP Error]', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
