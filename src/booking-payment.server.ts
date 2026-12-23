import { and, asc, eq, gt, isNull, lte, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { bookingPayment, serviceRequest, slotBooking, visit } from "@/db/schema";
import { createGatewayOrder, createGatewayRefund, fetchGatewayPayment, fetchGatewayRefund, fetchOrderPayments, razorpayTestKeys, validSignature, type RazorpayPayment } from "./razorpay.server";
import { notify, notifyAdmin, providerAccountEnabled } from "./workflow.server";

const minute = 60_000;
const recoveryWindow = 7 * 24 * 60 * minute;
const checkoutReceipt = (id: string) => `tap_${id.replaceAll("-", "")}`;

export async function startBookingPayment(customerId: string, id: string) {
  const keys = razorpayTestKeys();
  if (!keys) throw new Error("Test checkout is currently unavailable.");
  const intent = await db.transaction(async (transaction) => {
    const [booking] = await transaction.select().from(slotBooking)
      .where(and(eq(slotBooking.id, id), eq(slotBooking.customerId, customerId))).for("update");
    if (!booking?.requestId || booking.cancelledAt) throw new Error("There is no held slot for this booking.");
    const [hold] = await transaction.select({ providerId: visit.providerId }).from(visit).where(and(eq(visit.requestId, booking.requestId),
      isNull(visit.releasedAt), isNull(visit.confirmedAt), gt(visit.holdUntil, sql`clock_timestamp()`))).for("update");
    if (!hold) throw new Error("Your slot hold expired. Choose another time.");
    if (!(await providerAccountEnabled(transaction, hold.providerId))) throw new Error("This provider is unavailable. Choose another time.");
    const [existing] = await transaction.select().from(bookingPayment).where(eq(bookingPayment.bookingId, id));
    if (existing) {
      if (existing.status === "pending" && existing.orderId) return { amount: existing.amount, orderId: existing.orderId };
      throw new Error(existing.status === "creating" ? "Checkout is opening. Try again in a moment." : "This payment needs review. Check the booking status.");
    }
    await transaction.insert(bookingPayment).values({ bookingId: id, amount: booking.quotedAmount, nextCheckAt: new Date(Date.now() + minute) });
    return { amount: booking.quotedAmount, orderId: null };
  });

  if (intent.orderId) return { keyId: keys.keyId, ...intent, orderId: intent.orderId };
  try {
    const order = await createGatewayOrder(intent.amount, checkoutReceipt(id));
    if (order.amount !== intent.amount || order.currency !== "INR") throw new Error("The checkout order did not match the booking.");
    await db.update(bookingPayment).set({ orderId: order.id, status: "pending", nextCheckAt: new Date(Date.now() + 30_000) })
      .where(eq(bookingPayment.bookingId, id));
    return { keyId: keys.keyId, amount: intent.amount, orderId: order.id };
  } catch {
    await flagPaymentReview(id, "A service checkout order needs reconciliation in Razorpay.");
    throw new Error("Checkout could not be opened. The order needs review before you retry.");
  }
}

async function flagPaymentReview(id: string, message: string) {
  await db.transaction(async (transaction) => {
    const [changed] = await transaction.update(bookingPayment).set({ status: "review" }).where(and(eq(bookingPayment.bookingId, id), or(
      eq(bookingPayment.status, "creating"), eq(bookingPayment.status, "pending"), eq(bookingPayment.status, "refund_pending"),
    ))).returning({ id: bookingPayment.bookingId });
    if (changed) await notifyAdmin(transaction, `${message} Reference ${checkoutReceipt(id)}.`);
  });
}

async function settleCapture(id: string, payment: RazorpayPayment) {
  return db.transaction(async (transaction) => {
    const [booking] = await transaction.select().from(slotBooking).where(eq(slotBooking.id, id)).for("update");
    const [intent] = await transaction.select().from(bookingPayment).where(eq(bookingPayment.bookingId, id)).for("update");
    if (!booking?.requestId || !intent || intent.status !== "pending") return;
    if (payment.order_id !== intent.orderId || payment.amount !== intent.amount || payment.currency !== "INR") {
      throw new Error("The payment does not match this booking.");
    }
    if (payment.status !== "captured" && payment.status !== "refunded") return;
    const refunded = payment.status === "refunded" && payment.amount_refunded === payment.amount;
    if (!refunded && (payment.amount_refunded > 0 || payment.status === "refunded")) {
      await transaction.update(bookingPayment).set({ status: "review", paymentId: payment.id }).where(eq(bookingPayment.bookingId, id));
      await notifyAdmin(transaction, `A booking payment was partially refunded in Razorpay. Reference ${checkoutReceipt(id)}.`);
      return;
    }
    const [request] = await transaction.select({ providerId: serviceRequest.providerId }).from(serviceRequest)
      .where(eq(serviceRequest.id, booking.requestId));
    const [confirmed] = payment.amount_refunded === 0 && payment.status === "captured" && !booking.cancelledAt
      && request && await providerAccountEnabled(transaction, request.providerId)
      ? await transaction.update(visit).set({ confirmedAt: sql`clock_timestamp()` }).where(and(eq(visit.requestId, booking.requestId),
        isNull(visit.releasedAt), isNull(visit.confirmedAt), gt(visit.holdUntil, sql`clock_timestamp()`))).returning({ providerId: visit.providerId })
      : [];
    const status = confirmed ? "paid" : refunded ? "refunded" : "refund_pending";
    await transaction.update(bookingPayment).set({ paymentId: payment.id, status, nextCheckAt: new Date() }).where(eq(bookingPayment.bookingId, id));
    await notify(transaction, booking.customerId, confirmed ? "Your payment was verified and your visit is confirmed."
      : status === "refunded" ? "Your booking payment was refunded." : "Your slot is unavailable. The payment has been queued for a full refund.");
    if (confirmed) await notify(transaction, confirmed.providerId, "The booking is confirmed.");
  });
}

export async function verifyBookingPayment(customerId: string, id: string, value: { orderId: string; paymentId: string; signature: string }) {
  const keys = razorpayTestKeys();
  const [intent] = await db.select({ orderId: bookingPayment.orderId }).from(bookingPayment)
    .innerJoin(slotBooking, eq(slotBooking.id, bookingPayment.bookingId))
    .where(and(eq(slotBooking.customerId, customerId), eq(slotBooking.id, id)));
  if (!keys || !intent?.orderId || intent.orderId !== value.orderId || !validSignature(`${intent.orderId}|${value.paymentId}`, value.signature, keys.secret)) {
    throw new Error("The payment signature could not be verified.");
  }
  await settleCapture(id, await fetchGatewayPayment(value.paymentId));
}

export async function receiveCapturedPayment(orderId: string, paymentId: string) {
  const [intent] = await db.select({ id: bookingPayment.bookingId }).from(bookingPayment)
    .where(and(eq(bookingPayment.orderId, orderId), eq(bookingPayment.status, "pending")));
  if (intent) await settleCapture(intent.id, await fetchGatewayPayment(paymentId));
}

async function reconcileOne(intent: typeof bookingPayment.$inferSelect) {
  const id = intent.bookingId;
  if (intent.status === "creating") {
    await flagPaymentReview(id, "A service checkout order needs reconciliation in Razorpay.");
  } else if (intent.status === "pending" && intent.orderId) {
    const { items } = await fetchOrderPayments(intent.orderId);
    const payment = items.find((item) => item.status === "captured" || item.status === "refunded");
    if (payment) await settleCapture(id, payment);
  } else if (intent.status === "refund_pending" && intent.paymentId) {
    const refund = intent.refundId ? await fetchGatewayRefund(intent.paymentId, intent.refundId)
      : await createGatewayRefund(intent.paymentId, intent.amount, id);
    if (refund.payment_id !== intent.paymentId || refund.amount !== intent.amount || refund.currency !== "INR" || refund.status === "failed"
      || (intent.refundId && refund.id !== intent.refundId)) {
      await flagPaymentReview(id, "A booking refund needs review in Razorpay.");
    } else {
      await db.transaction(async (transaction) => {
        const [updated] = await transaction.update(bookingPayment).set({ refundId: refund.id,
          status: refund.status === "processed" ? "refunded" : "refund_pending" })
          .where(and(eq(bookingPayment.bookingId, id), eq(bookingPayment.status, "refund_pending"))).returning({ id: bookingPayment.bookingId });
        if (updated && refund.status === "processed") {
          const [booking] = await transaction.select({ customerId: slotBooking.customerId }).from(slotBooking).where(eq(slotBooking.id, id));
          await notify(transaction, booking.customerId, "Your full booking refund was processed.");
        }
      });
    }
  }
}

export async function checkOwnedBookingPayment(customerId: string, id: string) {
  const [intent] = await db.select({ payment: bookingPayment }).from(bookingPayment)
    .innerJoin(slotBooking, eq(slotBooking.id, bookingPayment.bookingId)).where(and(eq(slotBooking.customerId, customerId), eq(slotBooking.id, id)));
  if (intent && intent.payment.status !== "creating") await reconcileOne(intent.payment);
}

export async function reconcileBookingPayments() {
  if (!razorpayTestKeys()) return;
  const pending = await db.transaction(async (transaction) => {
    const due = await transaction.select().from(bookingPayment).where(and(lte(bookingPayment.nextCheckAt, sql`now()`), or(
      eq(bookingPayment.status, "creating"), eq(bookingPayment.status, "refund_pending"),
      and(eq(bookingPayment.status, "pending"), gt(bookingPayment.createdAt, new Date(Date.now() - recoveryWindow))),
    ))).orderBy(asc(bookingPayment.nextCheckAt)).limit(5).for("update", { skipLocked: true });
    for (const intent of due) await transaction.update(bookingPayment).set({ nextCheckAt: new Date(Date.now() + minute) })
      .where(eq(bookingPayment.bookingId, intent.bookingId));
    return due;
  });
  for (const intent of pending) {
    try { await reconcileOne(intent); }
    catch { console.warn("Razorpay booking reconciliation will retry."); }
  }
}
