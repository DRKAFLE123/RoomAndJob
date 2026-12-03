import nodemailer from 'nodemailer';

export interface SendEmailOtpResult {
  success: boolean;
  sentViaSmtp: boolean;
  deliveryMethod?: 'webhook' | 'resend' | 'smtp' | 'none';
  devCode?: string;
  error?: string;
}

export interface SendGmailVerificationParams {
  toEmail: string;
  code: string;
  verifyUrl?: string;
  recipientName?: string;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildVerificationEmailContent({
  toEmail,
  code,
  verifyUrl,
  recipientName,
}: SendGmailVerificationParams) {
  const displayName = escapeHtml(recipientName?.trim() || 'there');
  const safeUrl = verifyUrl ? escapeHtml(verifyUrl) : '';
  const subject = verifyUrl
    ? `Verify your RoomAndJob Gmail (${code})`
    : `${code} is your RoomAndJob verification code`;

  const text = [
    `Hi ${recipientName?.trim() || 'there'},`,
    '',
    'Welcome to RoomAndJob! Your account is already active — verify your Gmail anytime using either option below:',
    verifyUrl ? `\n1. Click this verification link:\n${verifyUrl}` : '',
    `\n${verifyUrl ? '2.' : '1.'} Or enter this 6-digit verification code in your account: ${code}`,
    '',
    `This link and code are valid for 24 hours (${toEmail}).`,
    'If you did not create a RoomAndJob account, you can safely ignore this email.',
    '',
    '— RoomAndJob Team',
  ]
    .filter(Boolean)
    .join('\n');

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 24px; background: #F2F5F9; border-radius: 16px;">
      <div style="background: #FFFFFF; border-radius: 16px; padding: 28px; border: 1px solid #DDE3EA;">
        <div style="text-align: center; margin-bottom: 20px;">
          <span style="font-size: 22px; font-weight: 900; color: #073B70; letter-spacing: -0.5px;">
            Room<span style="color: #FF8500;">And</span>Job
          </span>
          <div style="font-size: 11px; font-weight: 700; color: #FF8500; text-transform: uppercase; letter-spacing: 1px; margin-top: 2px;">
            Post and Earn
          </div>
        </div>

        <h2 style="margin: 0 0 10px; font-size: 18px; font-weight: 800; color: #263445; text-align: center;">
          Verify your Gmail address
        </h2>
        <p style="margin: 0 0 18px; font-size: 13px; color: #526071; line-height: 1.5; text-align: center;">
          Hi <strong>${displayName}</strong>, your RoomAndJob account is active! Click the button below to verify your Gmail address:
        </p>

        ${
          safeUrl
            ? `
          <div style="text-align: center; margin-bottom: 20px;">
            <a href="${safeUrl}" target="_blank" rel="noopener noreferrer"
              style="display: inline-block; background: #073B70; color: #FFFFFF; text-decoration: none; font-size: 14px; font-weight: 800; padding: 13px 28px; border-radius: 12px;">
              Verify Gmail Now ✓
            </a>
          </div>
        `
            : ''
        }

        <div style="background: #F2F5F9; border: 1.5px dashed #073B70; border-radius: 12px; padding: 14px; text-align: center; margin-bottom: 18px;">
          <div style="font-size: 11px; font-weight: 700; color: #526071; margin-bottom: 4px; text-transform: uppercase;">
            Or Enter 6-Digit Verification Code
          </div>
          <div style="font-family: monospace; font-size: 28px; font-weight: 900; letter-spacing: 7px; color: #073B70;">
            ${escapeHtml(code)}
          </div>
        </div>

        ${
          safeUrl
            ? `
          <p style="margin: 0 0 12px; font-size: 11px; color: #6B7280; word-break: break-all; text-align: center;">
            If the button doesn&apos;t work, copy &amp; open this link:<br/>
            <a href="${safeUrl}" style="color: #073B70;">${safeUrl}</a>
          </p>
        `
            : ''
        }

        <p style="margin: 0; font-size: 12px; color: #6B7280; text-align: center; line-height: 1.5;">
          Valid for <strong>24 hours</strong>. If you didn&apos;t create this account, you can safely ignore this email.
        </p>
      </div>
      <p style="margin: 14px 0 0; font-size: 11px; color: #9CA3AF; text-align: center;">
        © ${new Date().getFullYear()} RoomAndJob • Verified Rooms, Flats &amp; Jobs
      </p>
    </div>
  `;

  return { subject, text, html };
}

/**
 * Sends a verification link + 6-digit OTP email to the user's Gmail.
 * Prefers Cloudflare-compatible HTTPS transports (GMAIL_WEBHOOK_URL or RESEND_API_KEY)
 * before falling back to Gmail SMTP (nodemailer). Never throws.
 */
export async function sendGmailVerificationEmail(
  params: SendGmailVerificationParams
): Promise<SendEmailOtpResult> {
  const { toEmail, code } = params;
  const { subject, text, html } = buildVerificationEmailContent(params);

  // 1. Optional Google Apps Script / Cloudflare-safe HTTPS Mail Webhook
  const webhookUrl = process.env.GMAIL_WEBHOOK_URL;
  if (webhookUrl) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);
      const res = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: toEmail,
          subject,
          text,
          html,
          code,
          verifyUrl: params.verifyUrl,
          secret: process.env.GMAIL_WEBHOOK_SECRET || undefined,
        }),
        signal: controller.signal,
      });
      clearTimeout(timeout);
      if (res.ok) {
        return { success: true, sentViaSmtp: true, deliveryMethod: 'webhook' };
      }
      console.warn('[Gmail Webhook Warning] Non-OK response:', res.status);
    } catch (err: any) {
      console.warn('[Gmail Webhook Warning]', err?.message || err);
    }
  }

  // 2. Optional Resend HTTPS API (Cloudflare Workers / Edge compatible, zero TCP SMTP)
  const resendApiKey = process.env.RESEND_API_KEY;
  if (resendApiKey) {
    try {
      const fromAddr = process.env.RESEND_FROM_EMAIL || 'RoomAndJob <onboarding@resend.dev>';
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromAddr,
          to: [toEmail],
          subject,
          text,
          html,
        }),
        signal: controller.signal,
      });
      clearTimeout(timeout);
      if (res.ok) {
        return { success: true, sentViaSmtp: true, deliveryMethod: 'resend' };
      }
      const errText = await res.text().catch(() => '');
      console.warn('[Resend API Warning]', res.status, errText);
    } catch (err: any) {
      console.warn('[Resend API Warning]', err?.message || err);
    }
  }

  // 3. Gmail SMTP via nodemailer (Node.js runtime)
  const gmailUser = process.env.GMAIL_USER || process.env.SMTP_USER;
  const gmailPass = process.env.GMAIL_APP_PASSWORD || process.env.SMTP_PASS;

  if (!gmailUser || !gmailPass) {
    console.warn(
      `[Mailer Info] Email provider env (GMAIL_WEBHOOK_URL / RESEND_API_KEY / GMAIL_USER+GMAIL_APP_PASSWORD) not configured. Pending verify for ${toEmail} (code: ${code})`
    );
    return {
      success: false,
      sentViaSmtp: false,
      deliveryMethod: 'none',
      ...(process.env.NODE_ENV !== 'production' ? { devCode: code } : {}),
      error:
        'Email delivery provider is not configured on the server yet (GMAIL_USER/GMAIL_APP_PASSWORD or RESEND_API_KEY/GMAIL_WEBHOOK_URL).',
    };
  }

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: Number(process.env.SMTP_PORT || 465),
      secure: process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) === 465 : true,
      connectionTimeout: 6000,
      greetingTimeout: 6000,
      socketTimeout: 8000,
      auth: {
        user: gmailUser,
        pass: gmailPass,
      },
    });

    await transporter.sendMail({
      from: `"RoomAndJob" <${gmailUser}>`,
      to: toEmail,
      subject,
      text,
      html,
    });

    return { success: true, sentViaSmtp: true, deliveryMethod: 'smtp' };
  } catch (err: any) {
    console.error('[Gmail SMTP Error]', err);
    return {
      success: false,
      sentViaSmtp: false,
      deliveryMethod: 'smtp',
      error: err?.message || 'Failed to send verification email via Gmail SMTP.',
    };
  }
}

/**
 * Legacy helper wrapper kept for backward compatibility.
 */
export async function sendGmailOtpEmail(
  toEmail: string,
  code: string,
  recipientName?: string,
  verifyUrl?: string
): Promise<SendEmailOtpResult> {
  return sendGmailVerificationEmail({ toEmail, code, recipientName, verifyUrl });
}
