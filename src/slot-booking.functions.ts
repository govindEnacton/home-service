import { createServerFn } from "@tanstack/react-start";
import { getRequestHeaders, setResponseHeader } from "@tanstack/react-start/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { customerProfile } from "@/db/schema";
import { getActiveSession } from "@/lib/auth";
import { phoneNumber } from "./provider-details";
import { pinPattern, serviceSlugPattern } from "./storefront-catalog";
import { cancelSlotBooking, createPackageBooking, leaveSlotBookingFeedback, readSlotBooking, respondToSlotOffer } from "./slot-booking.server";
import { checkOwnedBookingPayment, startBookingPayment, verifyBookingPayment } from "./booking-payment.server";
import { orderId, paymentId, razorpayTestKeys } from "./razorpay.server";
import { issueSlotVisitCode, verifySlotVisitCode } from "./slot-visit.server";

async function requireAccount(role: "customer" | "provider") {
  const account = (await getActiveSession(getRequestHeaders()))?.user;
  if (account?.role !== role) throw new Response("Sign in to continue.", { status: account ? 403 : 401 });
  return account;
}

export const getBookingContact = createServerFn({ method: "GET" }).handler(async () => {
  setResponseHeader("Cache-Control", "private, no-store");
  const account = await requireAccount("customer");
  const [profile] = await db.select({ address: customerProfile.address, pin: customerProfile.postalCode }).from(customerProfile).where(eq(customerProfile.userId, account.id));
  return { name: account.name, phone: account.phone, address: profile?.address, pin: profile?.pin };
});

export const requestPackageBooking = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.uuid(), slug: z.string().max(80).regex(serviceSlugPattern), pin: z.string().regex(pinPattern), startsAt: z.iso.datetime(),
    name: z.string().trim().min(1).max(100), phone: phoneNumber, address: z.string().trim().min(1).max(400) }))
  .handler(async ({ data }) => createPackageBooking((await requireAccount("customer")).id, data));

export const getServiceBooking = createServerFn({ method: "GET" })
  .validator(z.object({ id: z.uuid() }))
  .handler(async ({ data }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    const role = (await getActiveSession(getRequestHeaders()))?.user;
    if (!role) return { requiresSignIn: true as const };
    const booking = role.role === "customer" ? await readSlotBooking(role.id, data.id) : null;
    return { requiresSignIn: false as const, booking: booking ? { ...booking,
      checkoutAvailable: Boolean(razorpayTestKeys()), paymentAmount: booking.paymentAmount ?? booking.quotedAmount,
    } : null };
  });

export const respondToBookingOffer = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.uuid(), decision: z.enum(["accept", "decline"]) }))
  .handler(async ({ data }) => respondToSlotOffer((await requireAccount("provider")).id, data.id, data.decision));

export const cancelServiceBooking = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.uuid() }))
  .handler(async ({ data }) => cancelSlotBooking((await requireAccount("customer")).id, data.id));

export const rateServiceBooking = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.uuid(), rating: z.number().int().min(1).max(5).optional(), comment: z.string().trim().max(400).optional() })
    .refine(({ rating, comment }) => rating !== undefined || Boolean(comment), "Choose a rating or write a comment."))
  .handler(async ({ data }) => leaveSlotBookingFeedback((await requireAccount("customer")).id, data));

export const startServicePayment = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.uuid() }))
  .handler(async ({ data }) => startBookingPayment((await requireAccount("customer")).id, data.id));

export const verifyServicePayment = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.uuid(), orderId, paymentId, signature: z.string().regex(/^[a-f\d]{64}$/i) }))
  .handler(async ({ data }) => verifyBookingPayment((await requireAccount("customer")).id, data.id, data));

export const checkServicePayment = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.uuid() }))
  .handler(async ({ data }) => checkOwnedBookingPayment((await requireAccount("customer")).id, data.id));

const visitCodeInput = z.object({ id: z.uuid(), stage: z.enum(["arrival", "completion"]) });

export const sendServiceVisitCode = createServerFn({ method: "POST" })
  .validator(visitCodeInput)
  .handler(async ({ data }) => issueSlotVisitCode((await requireAccount("provider")).id, data.id, data.stage));

export const verifyServiceVisitCode = createServerFn({ method: "POST" })
  .validator(visitCodeInput.extend({ code: z.string().regex(/^\d{6}$/, "Enter the six-digit code.") }))
  .handler(async ({ data }) => verifySlotVisitCode((await requireAccount("provider")).id, data.id, data.stage, data.code));
