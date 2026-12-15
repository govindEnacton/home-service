import nodemailer from "nodemailer";

const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
const smtpUser = process.env.BREVO_SMTP_USER?.trim();
const smtpKey = process.env.BREVO_SMTP_KEY?.trim();
const from = process.env.AUTH_FROM_EMAIL?.trim();

const transport = smtpUser && smtpKey && from ? nodemailer.createTransport({
  host: "smtp-relay.brevo.com",
  port: 587,
  secure: false,
  requireTLS: true,
  auth: { user: smtpUser, pass: smtpKey },
  connectionTimeout: 8_000,
  greetingTimeout: 8_000,
  socketTimeout: 10_000,
}) : undefined;

export const emailCustomerAuth = Boolean(transport);
export const googleCustomerAuth = clientId && clientSecret ? { clientId, clientSecret } : undefined;

export async function sendCustomerCode(email: string, code: string) {
  if (!transport) throw new Error("Brevo SMTP is not configured.");

  try {
    await transport.sendMail({
      from,
      to: email,
      subject: "Your Home Service sign-in code",
      text: `oyy taru otp aa che , joi le and manne ke kevu lage che ${code}. It expires in 5 minutes. If you didn’t request a code, you can ignore this email.`,
    });
  } catch (error) {
    const { code: smtpCode, responseCode } = (error ?? {}) as { code?: string; responseCode?: number };
    console.warn("Brevo SMTP could not send the sign-in code.", { smtpCode, responseCode });
    throw error;
  }
}
