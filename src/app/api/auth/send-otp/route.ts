import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { sendSmsOtp } from '@/lib/sms';

export async function POST(req: NextRequest) {
  try {
    const { phone } = await req.json();

    if (!phone || typeof phone !== 'string') {
      return NextResponse.json({ error: 'Valid phone number is required' }, { status: 400 });
    }

    const cleanPhone = phone.trim().replace(/\s+/g, '');

    // Validate phone number (Nepali 10 digits starting with 97/98/96, or international E.164 +...)
    const isNepal = /^(?:\+977)?(9[678]\d{8})$/.test(cleanPhone);
    const isInternational = /^\+[1-9]\d{6,14}$/.test(cleanPhone);

    if (!isNepal && !isInternational) {
      return NextResponse.json(
        { error: 'Please enter a valid phone number (e.g. 9812345678 or +9779812345678)' },
        { status: 400 }
      );
    }

    // Generate 6-digit OTP (in mock/dev, predictable or random 6 digits)
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes validity

    // Store in database
    try {
      await prisma.otpVerification.create({
        data: {
          phone: cleanPhone,
          code,
          expiresAt,
        },
      });
    } catch (dbErr) {
      // If DB is offline or not migrated yet in development, still proceed with mock OTP
      console.warn('[DB OTP Warning] Database insert skipped (mock mode active):', dbErr);
    }

    // Check if user account already exists in database
    let existingUser: any = null;
    try {
      existingUser = await prisma.user.findUnique({
        where: { phone: cleanPhone },
        select: {
          id: true,
          name: true,
          phone: true,
          role: true,
          plan: true,
        },
      });
    } catch (dbFindErr) {
      console.warn('[DB User Check Warning]', dbFindErr);
    }

    // Send SMS
    const smsResult = await sendSmsOtp(cleanPhone, code);

    if (!smsResult.success && !smsResult.devCode) {
      return NextResponse.json(
        { error: smsResult.error || 'Failed to dispatch SMS' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Verification code sent',
      // In development or mock mode, surface devCode so user can test without real SMS credit!
      devCode: smsResult.devCode,
      isExistingUser: Boolean(existingUser),
      userName: existingUser?.name || null,
    });
  } catch (error: any) {
    console.error('[Send OTP Error]', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
