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

export async function sendProviderEmailVerification(email: string, url: string) {
  if (!transport) throw new Error("Email delivery is temporarily unavailable.");
  try {
    await transport.sendMail({
      from,
      to: email,
      subject: "Confirm your new Home Service email",
      text: `Open this link within 30 minutes to confirm your new Home Service sign-in email:\n\n${url}\n\nIf you didn’t request this change, you can ignore this email.`,
    });
  } catch {
    throw new Error("Could not send the verification link. Try again.");
  }
}

export async function sendCustomerCode(email: string, code: string) {
  if (!transport) throw new Error("Brevo SMTP is not configured.");

  try {
    await transport.sendMail({
      from,
      to: email,
      subject: "Your Home Service sign-in code",
      text: `Your Home Service sign-in code is ${code}. Enter it on the sign-in page within 5 minutes.\n\nKeep this code private. If you didn’t request it, you can ignore this email.`,
      html: `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Your Home Service sign-in code</title></head>
<body style="margin:0;background:#f5f5f5;color:#171717;font-family:Arial,Helvetica,sans-serif;">
  <div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">Use your one-time code to sign in to Home Service. It expires in 5 minutes.</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
    <tr><td align="center" style="padding:28px 12px;">
      <table role="presentation" align="center" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;text-align:left;">
        <tr><td bgcolor="#171717" style="padding:18px 24px;border-radius:12px 12px 0 0;color:#ffffff;font-size:18px;font-weight:bold;">Home Service</td></tr>
        <tr><td bgcolor="#ffffff" style="padding:28px 24px;border:1px solid #dedede;border-top:0;border-radius:0 0 12px 12px;">
          <h1 style="margin:0 0 10px;font-size:26px;line-height:32px;">Your sign-in code</h1>
          <p style="margin:0 0 22px;font-size:16px;line-height:24px;">Enter this code on the Home Service sign-in page.</p>
          <p dir="ltr" style="margin:0;padding:16px 8px;background:#f5f5f5;border:1px solid #dedede;border-radius:8px;text-align:center;font:bold 34px/42px 'Courier New',monospace;letter-spacing:4px;">${code}</p>
          <p style="margin:10px 0 24px;color:#525252;font-size:14px;line-height:21px;">Expires in <strong>5 minutes</strong>.</p>
          <p style="margin:0;padding-top:16px;border-top:1px solid #dedede;color:#525252;font-size:14px;line-height:21px;">Keep this code private. If you didn’t request it, you can ignore this email.</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    });
  } catch (error) {
    const { code: smtpCode, responseCode } = (error ?? {}) as { code?: string; responseCode?: number };
    console.warn("Brevo SMTP could not send the sign-in code.", { smtpCode, responseCode });
    throw error;
  }
}

export async function sendBookingVisitCode(email: string, stage: "arrival" | "completion", code: string, minutes: number) {
  if (!transport) throw new Error("Email delivery is temporarily unavailable.");
  const title = stage === "arrival" ? "Confirm your provider’s arrival" : "Confirm your service is finished";
  const instruction = stage === "arrival"
    ? "Share this code only with your assigned provider once they arrive."
    : "Share this code only with your assigned provider once you’re satisfied the work is complete.";
  const expiry = `This Tap repair ${stage} code expires in ${minutes} minutes.`;
  await transport.sendMail({
    from,
    to: email,
    subject: `Home Service · ${title}`,
    text: `${title}\n\n${code}\n\n${instruction} ${expiry}`,
    html: `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<body style="margin:0;background:#f4f0fa;color:#211b2b;font-family:Arial,sans-serif"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">
<tr><td align="center" style="padding:28px 12px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;text-align:left;background:#fff;border-radius:16px">
<tr><td style="padding:24px 24px 0;font-size:16px;font-weight:bold">Home Service</td></tr><tr><td style="padding:16px 24px 24px">
<h1 style="margin:0 0 12px;font-size:24px;line-height:1.3">${title}</h1><p style="margin:0 0 18px;line-height:1.5">${instruction}</p>
<p dir="ltr" style="margin:0;padding:16px;background:#eee8f7;border-radius:8px;font-size:30px;letter-spacing:5px;font-weight:bold;text-align:center">${code}</p>
<p style="margin:12px 0 0;line-height:1.5;color:#504662">${expiry}</p></td></tr></table></td></tr></table></body></html>`,
  });
}
