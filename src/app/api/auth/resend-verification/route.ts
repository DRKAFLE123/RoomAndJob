import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession, createEmailVerifyToken, getRequestOrigin } from '@/lib/auth';
import { sendGmailVerificationEmail } from '@/lib/mailer';

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    const body = await req.json().catch(() => ({}));
    const requestedEmail = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';

    let user: any = null;
    if (session?.userId) {
      user = await (prisma.user as any).findUnique({
        where: { id: session.userId },
        select: { id: true, email: true, name: true, phone: true, isEmailVerified: true },
      });
    } else if (requestedEmail) {
      user = await (prisma.user as any).findFirst({
        where: { email: { equals: requestedEmail, mode: 'insensitive' } },
        select: { id: true, email: true, name: true, phone: true, isEmailVerified: true },
      });
    }

    if (!user) {
      return NextResponse.json({ error: 'Please log in first to resend your verification link.' }, { status: 401 });
    }

    const targetEmail = (user.email || requestedEmail || '').trim().toLowerCase();
    if (!targetEmail) {
      return NextResponse.json({ error: 'No Gmail address linked to this account.' }, { status: 400 });
    }

    if (user.isEmailVerified) {
      return NextResponse.json({
        success: true,
        alreadyVerified: true,
        message: 'Your Gmail is already verified!',
      });
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    await (prisma.otpVerification as any).updateMany({
      where: { email: targetEmail, verified: false },
      data: { verified: true },
    });

    await (prisma.otpVerification as any).create({
      data: {
        email: targetEmail,
        phone: user.phone,
        purpose: 'EMAIL_VERIFY',
        code,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      },
    });

    const verifyToken = await createEmailVerifyToken(user.id, targetEmail);
    const origin = getRequestOrigin(req);
    const verifyUrl = `${origin}/verify-email?token=${encodeURIComponent(verifyToken)}`;

    const mailResult = await sendGmailVerificationEmail({
      toEmail: targetEmail,
      code,
      verifyUrl,
      recipientName: user.name,
    });

    if (!mailResult.success) {
      return NextResponse.json(
        {
          success: false,
          sent: false,
          error:
            mailResult.error ||
            'Could not send email right now. Check GMAIL_WEBHOOK_URL / RESEND_API_KEY / Gmail SMTP settings.',
          ...(mailResult.devCode ? { devCode: mailResult.devCode } : {}),
        },
        { status: 200 }
      );
    }

    return NextResponse.json({
      success: true,
      sent: true,
      deliveryMethod: mailResult.deliveryMethod,
      message: `Verification link & code sent to ${targetEmail}. Please check your Gmail inbox or spam folder.`,
    });
  } catch (error: any) {
    console.error('[Resend Verification Error]', error);
    return NextResponse.json({ error: error.message || 'Failed to resend verification email.' }, { status: 500 });
  }
}
