// SMS Gateway Integration for RoomAndJob (roomandjob.com)
// Supports: Mock (Dev), Sparrow SMS (Nepal), Aakash SMS (Nepal)

export interface SendSmsResult {
  success: boolean;
  messageId?: string;
  error?: string;
  devCode?: string;
}

export async function sendSmsOtp(phone: string, code: string): Promise<SendSmsResult> {
  const provider = process.env.SMS_PROVIDER || 'mock';
  const cleanPhone = phone.replace(/[^0-9+]/g, '');

  const message = `[RoomAndJob] Your verification code is ${code}. Valid for 5 minutes. Never share this code.`;

  // 1. Mock / Development Mode (Default)
  if (provider === 'mock' || process.env.NODE_ENV !== 'production') {
    console.log(`\n========================================`);
    console.log(`[SMS OTP MOCK] To: ${cleanPhone}`);
    console.log(`[SMS OTP MOCK] Code: ${code}`);
    console.log(`[SMS OTP MOCK] Message: ${message}`);
    console.log(`========================================\n`);

    return {
      success: true,
      messageId: `mock_${Date.now()}`,
      devCode: code,
    };
  }

  // 2. Sparrow SMS (Nepal)
  if (provider === 'sparrow') {
    const token = process.env.SPARROW_SMS_TOKEN;
    const identity = process.env.SPARROW_SMS_IDENTITY || 'RoomAndJob';

    if (!token) {
      console.error('[SMS ERROR] Missing SPARROW_SMS_TOKEN');
      return { success: false, error: 'SMS service configuration error' };
    }

    try {
      const url = `http://api.sparrowsms.com/v2/sms/?token=${encodeURIComponent(
        token
      )}&from=${encodeURIComponent(identity)}&to=${encodeURIComponent(
        cleanPhone
      )}&text=${encodeURIComponent(message)}`;

      const response = await fetch(url, { method: 'GET' });
      const data = await response.json();

      if (response.ok && data.response_code === 200) {
        return { success: true, messageId: data.response };
      } else {
        return { success: false, error: data.response || 'Sparrow SMS delivery failed' };
      }
    } catch (err: any) {
      console.error('[SMS ERROR] Sparrow request failed:', err);
      return { success: false, error: err.message };
    }
  }

  // 3. Aakash SMS (Nepal)
  if (provider === 'aakash') {
    const token = process.env.AAKASH_SMS_AUTH_TOKEN;
    if (!token) {
      return { success: false, error: 'Missing AAKASH_SMS_AUTH_TOKEN' };
    }

    try {
      const response = await fetch('https://aakashsms.com/admin/public/sms/v3/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          auth_token: token,
          to: cleanPhone,
          text: message,
        }),
      });
      const data = await response.json();
      return { success: !data.error, messageId: data.data?.message_id, error: data.message };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  }

  return { success: false, error: 'Unknown SMS provider' };
}
