import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { receiveCapturedPayment } from "../../../booking-payment.server";
import { orderId, paymentId, razorpayTestKeys, validSignature } from "../../../razorpay.server";

const capture = z.object({ payload: z.object({ payment: z.object({ entity: z.object({ id: paymentId, order_id: orderId }) }) }) });

export const Route = createFileRoute("/api/razorpay/booking-webhook")({
  server: { handlers: { POST: async ({ request }) => {
    const secret = process.env.RAZORPAY_BOOKING_WEBHOOK_SECRET?.trim();
    if (!secret || !razorpayTestKeys()) return new Response(null, { status: 503 });
    const rawBody = await request.text();
    if (!validSignature(rawBody, request.headers.get("x-razorpay-signature") ?? "", secret)) return new Response(null, { status: 401 });
    let payload: unknown;
    try { payload = JSON.parse(rawBody); }
    catch { return new Response(null, { status: 400 }); }
    const event = z.object({ event: z.string() }).safeParse(payload);
    if (!event.success) return new Response(null, { status: 400 });
    if (event.data.event === "payment.captured") {
      const result = capture.safeParse(payload);
      if (!result.success) return new Response(null, { status: 400 });
      const payment = result.data.payload.payment.entity;
      await receiveCapturedPayment(payment.order_id, payment.id);
    }
    return new Response(null, { status: 204 });
  } } },
});
