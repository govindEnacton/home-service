import { createServerFn } from "@tanstack/react-start";
import { getRequestHeaders, setResponseHeader } from "@tanstack/react-start/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { customerProfile } from "@/db/schema";
import { auth } from "@/lib/auth";
import { phoneNumber } from "./provider-details";
import { pinPattern, tapRepairTestAmount } from "./storefront-catalog";
import { cancelSlotBooking, createTapRepairBooking, findTapRepairSlots, leaveSlotBookingFeedback, readSlotBooking, respondToSlotOffer } from "./slot-booking.server";
import { checkOwnedBookingPayment, startBookingPayment, verifyBookingPayment } from "./booking-payment.server";
import { orderId, paymentId, razorpayTestKeys } from "./razorpay.server";
import { issueSlotVisitCode, verifySlotVisitCode } from "./slot-visit.server";

async function requireAccount(role: "customer" | "provider") {
  const account = (await auth.api.getSession({ headers: getRequestHeaders() }))?.user;
  if (account?.role !== role) throw new Response("Sign in to continue.", { status: account ? 403 : 401 });
  return account;
}

export const getTapRepairTimes = createServerFn({ method: "GET" })
  .validator(z.object({ pin: z.string().regex(pinPattern).optional() }))
  .handler(async ({ data }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    return data.pin ? findTapRepairSlots(data.pin) : [];
  });

export const getTapRepairContact = createServerFn({ method: "GET" }).handler(async () => {
  setResponseHeader("Cache-Control", "private, no-store");
  const account = await requireAccount("customer");
  const [profile] = await db.select({ address: customerProfile.address, pin: customerProfile.postalCode }).from(customerProfile).where(eq(customerProfile.userId, account.id));
  return { name: account.name, phone: account.phone, address: profile?.address, pin: profile?.pin };
});

export const requestTapRepair = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.uuid(), pin: z.string().regex(pinPattern), startsAt: z.iso.datetime(),
    name: z.string().trim().min(1).max(100), phone: phoneNumber, address: z.string().trim().min(1).max(400) }))
  .handler(async ({ data }) => createTapRepairBooking((await requireAccount("customer")).id, data));

export const getTapRepairBooking = createServerFn({ method: "GET" })
  .validator(z.object({ id: z.uuid() }))
  .handler(async ({ data }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    const role = (await auth.api.getSession({ headers: getRequestHeaders() }))?.user;
    if (!role) return { requiresSignIn: true as const };
    const booking = role.role === "customer" ? await readSlotBooking(role.id, data.id) : null;
    return { requiresSignIn: false as const, booking: booking ? { ...booking,
      checkoutAvailable: Boolean(razorpayTestKeys()), paymentAmount: booking.paymentAmount ?? tapRepairTestAmount,
    } : null };
  });

export const respondToTapRepair = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.uuid(), decision: z.enum(["accept", "decline"]) }))
  .handler(async ({ data }) => respondToSlotOffer((await requireAccount("provider")).id, data.id, data.decision));

export const cancelTapRepair = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.uuid() }))
  .handler(async ({ data }) => cancelSlotBooking((await requireAccount("customer")).id, data.id));

export const rateTapRepair = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.uuid(), rating: z.number().int().min(1).max(5), comment: z.string().trim().max(400).optional() }))
  .handler(async ({ data }) => leaveSlotBookingFeedback((await requireAccount("customer")).id, data));

export const startTapRepairPayment = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.uuid() }))
  .handler(async ({ data }) => startBookingPayment((await requireAccount("customer")).id, data.id));

export const verifyTapRepairPayment = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.uuid(), orderId, paymentId, signature: z.string().regex(/^[a-f\d]{64}$/i) }))
  .handler(async ({ data }) => verifyBookingPayment((await requireAccount("customer")).id, data.id, data));

export const checkTapRepairPayment = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.uuid() }))
  .handler(async ({ data }) => checkOwnedBookingPayment((await requireAccount("customer")).id, data.id));

const visitCodeInput = z.object({ id: z.uuid(), stage: z.enum(["arrival", "completion"]) });

export const sendTapRepairVisitCode = createServerFn({ method: "POST" })
  .validator(visitCodeInput)
  .handler(async ({ data }) => issueSlotVisitCode((await requireAccount("provider")).id, data.id, data.stage));

export const verifyTapRepairVisitCode = createServerFn({ method: "POST" })
  .validator(visitCodeInput.extend({ code: z.string().regex(/^\d{6}$/, "Enter the six-digit code.") }))
  .handler(async ({ data }) => verifySlotVisitCode((await requireAccount("provider")).id, data.id, data.stage, data.code));
