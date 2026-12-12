import nodemailer from "nodemailer";

export function isSmtpConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim()
  );
}

export async function sendOtpEmail(
  toEmail: string,
  otpCode: string
): Promise<{ deliveredVia: "smtp" | "preview" }> {
  if (!isSmtpConfigured()) {
    console.info(
      `[Sahana Speaks OTP Preview] Email: ${toEmail} | Code: ${otpCode}`
    );
    return { deliveredVia: "preview" };
  }

  const host = process.env.SMTP_HOST!.trim();
  const user = process.env.SMTP_USER!.trim();
  const rawPass = process.env.SMTP_PASS!.trim();
  const pass = host === "smtp.gmail.com" ? rawPass.replace(/\s+/g, "") : rawPass;
  const port = Number(process.env.SMTP_PORT || "587");
  const secure = process.env.SMTP_SECURE === "true" || port === 465;
  const from = process.env.SMTP_FROM?.trim() || `Sahana Speaks <${user}>`;

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: {
      user,
      pass,
    },
  });

  await transporter.sendMail({
    from,
    to: toEmail,
    subject: `${otpCode} is your Sahana Speaks My Bookings verification code`,
    text: `Your Sahana Speaks verification code is: ${otpCode}\n\nThis code expires in 10 minutes. If you did not request this, you can safely ignore this email.`,
    html: `
      <div style="font-family: Georgia, serif; max-width: 520px; margin: 0 auto; background: #fdfbf7; border: 1px solid #dca11d55; border-radius: 20px; padding: 32px; color: #172527;">
        <p style="font-size: 12px; letter-spacing: 2px; text-transform: uppercase; color: #c60e46; font-weight: bold; margin: 0 0 8px;">Sahana Speaks • Heal • Grow • Transform</p>
        <h1 style="font-size: 24px; color: #084449; margin: 0 0 14px;">Your My Bookings Login Code</h1>
        <p style="font-size: 15px; line-height: 1.6; color: #4d5e61; margin: 0 0 24px;">Use the 6-digit code below to access your upcoming sessions, payment receipts, and completed events.</p>
        <div style="background: #084449; color: #f4d27a; font-family: monospace; font-size: 32px; font-weight: bold; letter-spacing: 8px; text-align: center; padding: 18px 24px; border-radius: 14px; margin-bottom: 24px;">
          ${otpCode}
        </div>
        <p style="font-size: 13px; color: #4d5e61; margin: 0;">This code expires in 10 minutes. If you did not request it, you can safely ignore this email.</p>
      </div>
    `,
  });

  return { deliveredVia: "smtp" };
}
