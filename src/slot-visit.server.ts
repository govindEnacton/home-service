import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { and, eq, isNotNull, isNull } from "drizzle-orm";
import { db } from "@/db";
import { bookingPayment, servicePackage, serviceRequest, slotBooking, user, visit } from "@/db/schema";
import { sendBookingVisitCode } from "@/lib/customer-auth.server";
import { notify, type Transaction } from "./workflow.server";
import { visitCodeLifetime, visitCodeMinutes, visitCodeResendDelay } from "./visit-code-timing";

type Stage = "arrival" | "completion";
const maxAttempts = 5;

async function lockVisit(transaction: Transaction, providerId: string, id: string, stage: Stage) {
  // Use the same booking lock as payment and cancellation before changing the visit.
  const [booking] = await transaction.select().from(slotBooking)
    .where(and(eq(slotBooking.id, id), isNull(slotBooking.cancelledAt))).for("update");
  if (!booking?.requestId) throw new Error("This visit is unavailable.");
  const [active] = await transaction.select({ visit, email: user.email, emailVerified: user.emailVerified, packageName: servicePackage.name })
    .from(visit)
    .innerJoin(serviceRequest, eq(serviceRequest.id, visit.requestId))
    .innerJoin(user, eq(user.id, serviceRequest.customerId))
    .innerJoin(bookingPayment, eq(bookingPayment.bookingId, id))
    .innerJoin(servicePackage, eq(servicePackage.slug, booking.packageSlug))
    .where(and(eq(visit.requestId, booking.requestId), eq(visit.providerId, providerId),
      isNotNull(visit.confirmedAt), isNull(visit.releasedAt), isNull(visit.endedAt),
      eq(bookingPayment.status, "paid"), eq(serviceRequest.status, stage === "arrival" ? "accepted" : "in_progress")))
    .for("update", { of: visit });
  if (!active) throw new Error(`This visit is no longer waiting for ${stage} verification.`);
  const now = new Date();
  if (now.getTime() < active.visit.startsAt.getTime() - 60 * 60_000) {
    throw new Error("The arrival code opens 30 [60 for test mode] minutes before the scheduled visit.");
  }
  if (!active.emailVerified) throw new Error("The customer needs a verified email to receive a visit code.");
  return { ...active, customerId: booking.customerId, now };
}

function visitCode(stage: Stage, nonce: string, email: string) {
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret) throw new Error("Visit verification is temporarily unavailable.");
  const digest = createHmac("sha256", secret).update(JSON.stringify(["slot-visit", stage, nonce, email])).digest();
  return String(digest.readUInt32BE(0) % 1_000_000).padStart(6, "0");
}

export async function issueSlotVisitCode(providerId: string, id: string, stage: Stage) {
  const nonce = randomUUID();
  const issue = await db.transaction(async (transaction) => {
    const active = await lockVisit(transaction, providerId, id, stage);
    const { codeExpiresAt } = active.visit;
    const now = active.now.getTime();
    if (codeExpiresAt && codeExpiresAt.getTime() - visitCodeLifetime + visitCodeResendDelay > now) {
      throw new Error("Wait one minute before requesting another code.");
    }
    const code = visitCode(stage, nonce, active.email);
    await transaction.update(visit).set({ codeNonce: nonce, codeExpiresAt: new Date(now + visitCodeLifetime), codeAttempts: 0 })
      .where(eq(visit.id, active.visit.id));
    return { ...active, code };
  });

  const sameCode = and(eq(visit.id, issue.visit.id), eq(visit.codeNonce, nonce));
  try {
    await sendBookingVisitCode(issue.email, stage, issue.code, visitCodeMinutes);
  } catch {
    await db.update(visit).set({ codeNonce: null }).where(sameCode);
    throw new Error(`Couldn’t email the ${stage} code. Wait one minute and try again.`);
  }
  await db.transaction(async (transaction) => {
    const [current] = await transaction.select({ id: visit.id }).from(visit).where(sameCode).for("update");
    if (!current) throw new Error("The visit changed while sending the code.");
    await notify(transaction, issue.customerId, `Check your email for your ${issue.packageName} ${stage} code.`, issue.visit.requestId);
  });
}

export async function verifySlotVisitCode(providerId: string, id: string, stage: Stage, code: string) {
  const error = await db.transaction(async (transaction) => {
    const active = await lockVisit(transaction, providerId, id, stage);
    const { codeNonce, codeExpiresAt, codeAttempts, requestId } = active.visit;
    if (!codeNonce || !codeExpiresAt || codeExpiresAt <= active.now) return "Request a new code to continue.";
    if (codeAttempts >= maxAttempts) return "Too many incorrect attempts. Request a new code.";
    const expected = visitCode(stage, codeNonce, active.email);
    if (!timingSafeEqual(Buffer.from(expected), Buffer.from(code))) {
      await transaction.update(visit).set({ codeAttempts: codeAttempts + 1 }).where(eq(visit.id, active.visit.id));
      return codeAttempts + 1 === maxAttempts ? "Too many incorrect attempts. Request a new code." : "The code didn’t match. Check the latest email and try again.";
    }
    await transaction.update(visit).set({ codeNonce: null, codeExpiresAt: null, codeAttempts: 0,
      ...(stage === "arrival" ? { startedAt: active.now } : { endedAt: active.now }),
    }).where(eq(visit.id, active.visit.id));
    await transaction.update(serviceRequest).set({ status: stage === "arrival" ? "in_progress" : "completed" })
      .where(eq(serviceRequest.id, requestId));
    await notify(transaction, active.customerId, stage === "arrival" ? `Your provider’s arrival was verified. ${active.packageName} has started.`
      : `Your ${active.packageName} visit is complete.`, requestId);
    if (stage === "completion") await notify(transaction, providerId, `${active.packageName} was marked complete in your schedule.`);
  });
  if (error) throw new Error(error);
}
