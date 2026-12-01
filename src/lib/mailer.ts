import nodemailer from 'nodemailer';

export interface SendEmailOtpResult {
  success: boolean;
  sentViaSmtp: boolean;
  devCode?: string;
  error?: string;
}

/**
 * Sends a 6-digit verification OTP email using Gmail SMTP (via nodemailer).
 * Requires GMAIL_USER and GMAIL_APP_PASSWORD in environment variables.
 */
export async function sendGmailOtpEmail(
  toEmail: string,
  code: string,
  recipientName?: string
): Promise<SendEmailOtpResult> {
  const gmailUser = process.env.GMAIL_USER || process.env.SMTP_USER;
  const gmailPass = process.env.GMAIL_APP_PASSWORD || process.env.SMTP_PASS;

  if (!gmailUser || !gmailPass) {
    console.warn(
      `[Mailer Warning] GMAIL_USER or GMAIL_APP_PASSWORD is not configured. OTP for ${toEmail}: ${code}`
    );
    // In local development, return devCode so registration can still be tested cleanly.
    if (process.env.NODE_ENV !== 'production') {
      return {
        success: true,
        sentViaSmtp: false,
        devCode: code,
      };
    }
    return {
      success: false,
      sentViaSmtp: false,
      error: 'Email service is not configured on the server (missing GMAIL_USER / GMAIL_APP_PASSWORD).',
    };
  }

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: Number(process.env.SMTP_PORT || 465),
      secure: process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) === 465 : true,
      auth: {
        user: gmailUser,
        pass: gmailPass,
      },
    });

    const displayName = recipientName?.trim() || 'there';

    await transporter.sendMail({
      from: `"RoomAndJob" <${gmailUser}>`,
      to: toEmail,
      subject: `${code} is your RoomAndJob verification code`,
      text: `Hi ${displayName},\n\nYour RoomAndJob Gmail verification code is: ${code}\n\nThis code will expire in 10 minutes. Never share this code with anyone.\n\n— RoomAndJob Team`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; background: #F2F5F9; border-radius: 16px;">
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
            <p style="margin: 0 0 20px; font-size: 13px; color: #526071; line-height: 1.5; text-align: center;">
              Hi <strong>${displayName}</strong>, use the 6-digit verification code below to complete your RoomAndJob account registration.
            </p>

            <div style="background: #F2F5F9; border: 1.5px dashed #073B70; border-radius: 12px; padding: 16px; text-align: center; margin-bottom: 20px;">
              <div style="font-family: monospace; font-size: 32px; font-weight: 900; letter-spacing: 8px; color: #073B70;">
                ${code}
              </div>
            </div>

            <p style="margin: 0; font-size: 12px; color: #6B7280; text-align: center; line-height: 1.5;">
              This code expires in <strong>10 minutes</strong>. If you didn't request this, you can safely ignore this email.
            </p>
          </div>
          <p style="margin: 14px 0 0; font-size: 11px; color: #9CA3AF; text-align: center;">
            © ${new Date().getFullYear()} RoomAndJob • Verified Rooms, Flats &amp; Jobs
          </p>
        </div>
      `,
    });

    return { success: true, sentViaSmtp: true };
  } catch (err: any) {
    console.error('[Gmail SMTP Error]', err);
    return {
      success: false,
      sentViaSmtp: false,
      error: err?.message || 'Failed to send verification email via Gmail SMTP.',
    };
  }
}
