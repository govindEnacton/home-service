import nodemailer from "nodemailer";

const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
const smtpUser = process.env.BREVO_SMTP_USER?.trim();
const smtpKey = process.env.BREVO_SMTP_KEY?.trim();
const smtpPort = Number(process.env.BREVO_SMTP_PORT);
const from = process.env.AUTH_FROM_EMAIL?.trim();
const smtpConfigured = Boolean(smtpUser && smtpKey && from);
const validSmtpPort = Number.isInteger(smtpPort) && smtpPort > 0 && smtpPort <= 65535;
const implicitTLS = smtpPort === 465;

if (smtpConfigured && !validSmtpPort) {
  console.warn("Set BREVO_SMTP_PORT to a valid SMTP port to enable email delivery.");
}

const transport = smtpConfigured && validSmtpPort ? nodemailer.createTransport({
  host: "smtp-relay.brevo.com",
  port: smtpPort,
  secure: implicitTLS,
  requireTLS: !implicitTLS,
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

function codeMessage(code: string, { subject, heading, instruction, notice, minutes }: {
  subject: string;
  heading: string;
  instruction: string;
  notice: string;
  minutes: number;
}) {
  const expiry = `This code expires in ${minutes} minutes.`;
  const unexpected = "If you weren’t expecting this email, you can ignore it.";
  return {
    subject,
    text: [heading, instruction, code, expiry, `Security notice: ${notice}`, unexpected].join("\n\n"),
    html: `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${subject}</title></head>
<body style="margin:0;background:#f5f5f5;color:#171717;font-family:Arial,Helvetica,sans-serif;">
  <div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">${instruction} ${expiry}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
    <tr><td align="center" style="padding:28px 12px;">
      <table role="presentation" align="center" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;text-align:left;">
        <tr><td bgcolor="#171717" style="padding:18px 24px;border-radius:12px 12px 0 0;color:#ffffff;font-size:18px;font-weight:bold;">Home Service</td></tr>
        <tr><td bgcolor="#ffffff" style="padding:28px 24px;border:1px solid #dedede;border-top:0;border-radius:0 0 12px 12px;">
          <h1 style="margin:0 0 10px;font-size:26px;line-height:32px;">${heading}</h1>
          <p style="margin:0 0 22px;font-size:16px;line-height:24px;">${instruction}</p>
          <p dir="ltr" style="margin:0;padding:16px 8px;background:#f5f5f5;border:1px solid #dedede;border-radius:8px;text-align:center;font:bold 34px/42px 'Courier New',monospace;letter-spacing:4px;">${code}</p>
          <p style="margin:10px 0 24px;color:#525252;font-size:14px;line-height:21px;">${expiry}</p>
          <p style="margin:0;padding-top:16px;border-top:1px solid #dedede;font-size:14px;line-height:21px;"><strong>Security notice</strong><br>${notice}</p>
          <p style="margin:12px 0 0;color:#525252;font-size:14px;line-height:21px;">${unexpected}</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
  };
}

export async function sendCustomerCode(email: string, code: string, purpose: "sign-in" | "email-change" = "sign-in") {
  if (!transport) throw new Error("Brevo SMTP is not configured.");

  try {
    await transport.sendMail({
      from,
      to: email,
      ...codeMessage(code, purpose === "email-change" ? {
        subject: "Home Service email change code",
        heading: "Confirm your email change",
        instruction: "Enter this code in your Home Service profile to verify this email address.",
        notice: "Do not share this verification code with anyone.",
        minutes: 5,
      } : {
        subject: "Home Service sign-in code",
        heading: "Your sign-in code",
        instruction: "Enter this code on the Home Service sign-in page.",
        notice: "Do not share this sign-in code with anyone.",
        minutes: 5,
      }),
    });
  } catch (error) {
    const { code: smtpCode, responseCode } = (error ?? {}) as { code?: string; responseCode?: number };
    console.warn("Brevo SMTP could not send the account verification code.", { smtpCode, responseCode });
    throw error;
  }
}

export async function sendBookingVisitCode(email: string, stage: "arrival" | "completion", code: string, minutes: number) {
  if (!transport) throw new Error("Email delivery is temporarily unavailable.");
  const arrival = stage === "arrival";
  await transport.sendMail({
    from,
    to: email,
    ...codeMessage(code, {
      subject: `Home Service ${stage} code`,
      heading: arrival ? "Confirm your provider’s arrival" : "Confirm your service is finished",
      instruction: arrival
        ? "Give this code to your assigned provider when they arrive at your address."
        : "Give this code to your assigned provider once you’ve checked that the work is complete.",
      notice: "Do not share this code with anyone except your assigned provider.",
      minutes,
    }),
  });
}
