import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";

export function razorpayTestKeys() {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const secret = process.env.RAZORPAY_KEY_SECRET?.trim();
  return keyId?.startsWith("rzp_test_") && secret ? { keyId, secret } : undefined;
}

export function validSignature(value: string, signature: string, secret: string) {
  if (!/^[a-f\d]{64}$/i.test(signature)) return false;
  return timingSafeEqual(createHmac("sha256", secret).update(value).digest(), Buffer.from(signature, "hex"));
}

export const orderId = z.string().regex(/^order_[A-Za-z0-9]+$/);
export const paymentId = z.string().regex(/^pay_[A-Za-z0-9]+$/);
const refundId = z.string().regex(/^rfnd_[A-Za-z0-9]+$/);
const order = z.object({ id: orderId, amount: z.number().int(), currency: z.string() });
const payment = z.object({ id: paymentId, order_id: orderId, amount: z.number().int(), currency: z.string(), status: z.string(), amount_refunded: z.number().int().default(0) });
const refund = z.object({ id: refundId, payment_id: paymentId, amount: z.number().int(), currency: z.string(), status: z.string() });
export type RazorpayPayment = z.infer<typeof payment>;

async function gateway<T>(path: string, shape: z.ZodType<T>, body?: object, refundKey?: string) {
  const keys = razorpayTestKeys();
  if (!keys) throw new Error("Razorpay Test Mode credentials are required.");
  const response = await fetch(`https://api.razorpay.com/v1${path}`, {
    method: body ? "POST" : "GET",
    headers: { Authorization: `Basic ${Buffer.from(`${keys.keyId}:${keys.secret}`).toString("base64")}`,
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(refundKey ? { "X-Refund-Idempotency": refundKey } : {}) },
    body: body ? JSON.stringify(body) : undefined,
    redirect: "error",
    signal: AbortSignal.timeout(8_000),
  });
  if (!response.ok) throw new Error("Razorpay could not complete the request.");
  return shape.parse(await response.json());
}

export const createGatewayOrder = (amount: number, receipt: string) => gateway("/orders", order, { amount, currency: "INR", receipt });
export const fetchGatewayPayment = (id: string) => gateway(`/payments/${paymentId.parse(id)}`, payment);
export const fetchOrderPayments = (id: string) => gateway(`/orders/${orderId.parse(id)}/payments`, z.object({ items: z.array(payment) }));
export const createGatewayRefund = (id: string, amount: number, key: string) => gateway(`/payments/${paymentId.parse(id)}/refund`, refund, { amount, speed: "normal" }, key);
export const fetchGatewayRefund = (id: string, refundReference: string) => gateway(`/payments/${paymentId.parse(id)}/refunds/${refundId.parse(refundReference)}`, refund);
