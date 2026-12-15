import { APIError } from "better-auth/api";

const clientId = process.env.GOOGLE_CLIENT_ID;
const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
const emailKey = process.env.RESEND_API_KEY;
const from = process.env.AUTH_FROM_EMAIL;

export const emailCustomerAuth = Boolean(emailKey && from);
export const googleCustomerAuth = clientId && clientSecret ? { clientId, clientSecret } : undefined;

export async function sendCustomerCode(email: string, code: string) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${emailKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [email],
      subject: "Your Home Service sign-in code",
      text: `Your Home Service sign-in code is ${code}. It expires in 5 minutes. If you didn’t request a code, you can ignore this email.`,
    }),
    signal: AbortSignal.timeout(8_000),
  }).catch(() => undefined);
  if (!response?.ok) {
    throw new APIError("SERVICE_UNAVAILABLE", { message: "Couldn’t send the code. Try again in a moment." });
  }
}
