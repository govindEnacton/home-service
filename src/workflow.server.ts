import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { and, eq, inArray, isNull, lte, sql } from "drizzle-orm";
import { db } from "@/db";
import { adminProfile, notification, providerAvailability, providerService, serviceProvider, serviceRequest, slotBooking, user, visit } from "@/db/schema";

import { visitHoldDeadline } from "./visit-hold";

export type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];
type Request = typeof serviceRequest.$inferSelect;
type ActiveVisit = typeof visit.$inferSelect;
export type RequestAction = "propose" | "decline" | "confirm" | "reschedule" | "cancel" | "start" | "complete" | "end";
const codeDuration = 10 * 60_000;

export async function notify(transaction: Transaction, recipientId: string, message: string, requestId?: string) {
  await transaction.insert(notification).values({ recipientId, message, requestId });
}

export async function notifyAdmin(transaction: Transaction, message: string) {
  const [admin] = await transaction.select({ userId: adminProfile.userId }).from(adminProfile);
  if (admin) await notify(transaction, admin.userId, message);
}

export async function providerAccountEnabled(transaction: Transaction, providerId: string) {
  const [account] = await transaction.select({ disabledAt: user.providerDisabledAt }).from(user)
    .where(eq(user.id, providerId)).for("share");
  return Boolean(account && !account.disabledAt);
}

async function notifyHoldExpired(transaction: Transaction, requestIds: string[]) {
  if (!requestIds.length) return;
  const requests = await transaction.select({ id: serviceRequest.id, customerId: serviceRequest.customerId, providerId: serviceRequest.providerId })
    .from(serviceRequest).where(inArray(serviceRequest.id, requestIds));
  const bookings = await transaction.select({ requestId: slotBooking.requestId }).from(slotBooking).where(inArray(slotBooking.requestId, requestIds));
  const checkoutRequests = new Set(bookings.map((booking) => booking.requestId));
  await transaction.insert(notification).values(requests.flatMap((request) => [request.customerId, request.providerId].map((recipientId) => {
    const checkout = checkoutRequests.has(request.id);
    return { recipientId, requestId: checkout ? undefined : request.id, message: checkout
      ? "The booking hold expired. The slot is available again."
      : "The proposed visit expired. The provider can offer another time." };
  })));
}

export async function expireRequestsAndHolds() {
  await db.transaction(async (transaction) => {
    const expired = await transaction.update(serviceRequest).set({ status: "expired" })
      .where(and(eq(serviceRequest.status, "pending"), lte(serviceRequest.responseDeadline, sql`now()`)))
      .returning({ id: serviceRequest.id, customerId: serviceRequest.customerId });
    if (expired.length) await transaction.insert(notification).values(expired.map((request) => ({
      recipientId: request.customerId, requestId: request.id, message: "Your request expired. You can choose another provider.",
    })));
    const unmatched = await transaction.update(slotBooking).set({ expiredAt: sql`now()` }).where(and(
      isNull(slotBooking.requestId), isNull(slotBooking.expiredAt), isNull(slotBooking.cancelledAt), lte(slotBooking.responseDeadline, sql`now()`),
    )).returning({ customerId: slotBooking.customerId });
    if (unmatched.length) await transaction.insert(notification).values(unmatched.map(({ customerId }) => ({
      recipientId: customerId, message: "No provider accepted your requested slot. Choose another time.",
    })));
    const holds = await transaction.update(visit).set({ releasedAt: sql`now()` }).where(and(
      isNull(visit.releasedAt), isNull(visit.confirmedAt), lte(visit.holdUntil, sql`now()`),
    )).returning({ requestId: visit.requestId });
    await notifyHoldExpired(transaction, holds.map((hold) => hold.requestId));
  });
}

async function lockRequest(transaction: Transaction, requestId: string, actorId: string) {
  const [request] = await transaction.select().from(serviceRequest).where(and(eq(serviceRequest.id, requestId),
    sql`not exists (select 1 from slot_booking b where b.request_id = ${serviceRequest.id})`,
    sql`(${serviceRequest.providerId} = ${actorId} or ${serviceRequest.customerId} = ${actorId})`,
  )).for("update");
  if (!request) throw new Error("This request is unavailable.");
  return request;
}

async function lockActiveVisit(transaction: Transaction, requestId: string) {
  const [active] = await transaction.select().from(visit).where(and(eq(visit.requestId, requestId), isNull(visit.releasedAt))).for("update");
  return active;
}

async function releaseVisit(transaction: Transaction, active: ActiveVisit, now: Date) {
  await transaction.update(visit).set({ releasedAt: now, codeNonce: null, codeExpiresAt: null }).where(eq(visit.id, active.id));
}

export async function reserveSlot(transaction: Transaction, request: Pick<Request, "id" | "providerId">, slotStart: string, checkoutHoldMs?: number, minimumMinutes = 0) {
  const startsAt = new Date(slotStart);
  const [slot] = await transaction.select().from(providerAvailability).where(and(
    eq(providerAvailability.providerId, request.providerId), eq(providerAvailability.startsAt, startsAt),
  )).for("update");
  const now = new Date();
  if (!slot || slot.status !== "available" || slot.startsAt <= now) throw new Error("Choose an available future slot.");
  if (slot.endsAt.getTime() - slot.startsAt.getTime() < minimumMinutes * 60_000) throw new Error("This slot is too short for the service.");
  const reclaimed = await transaction.update(visit).set({ releasedAt: now }).where(and(
    eq(visit.providerId, slot.providerId), eq(visit.startsAt, startsAt), isNull(visit.releasedAt),
    isNull(visit.confirmedAt), lte(visit.holdUntil, now),
  )).returning({ requestId: visit.requestId });
  await notifyHoldExpired(transaction, reclaimed.map((hold) => hold.requestId));
  const [reserved] = await transaction.insert(visit).values({
    providerId: slot.providerId, startsAt: slot.startsAt, endsAt: slot.endsAt, requestId: request.id,
    holdUntil: checkoutHoldMs === undefined ? visitHoldDeadline(now, slot.startsAt) : new Date(Math.min(now.getTime() + checkoutHoldMs, slot.startsAt.getTime())),
  }).onConflictDoNothing().returning({ id: visit.id });
  if (!reserved) throw new Error("That slot is already reserved. Choose another time.");
}

function startCode(nonce: string) {
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret) throw new Error("Set BETTER_AUTH_SECRET to enable start codes.");
  const digest = createHmac("sha256", secret).update(`visit-start:${nonce}`).digest();
  return String(digest.readUInt32BE(0) % 1_000_000).padStart(6, "0");
}

export async function issueStartCode(requestId: string, customerId: string) {
  return db.transaction(async (transaction) => {
    const request = await lockRequest(transaction, requestId, customerId);
    const active = await lockActiveVisit(transaction, request.id);
    if (request.customerId !== customerId || request.status !== "accepted" || !active?.confirmedAt) {
      throw new Error("A confirmed visit is required to show the start code.");
    }
    const now = new Date();
    if (active.codeNonce && active.codeExpiresAt && active.codeExpiresAt > now) {
      if (active.codeAttempts >= 5) throw new Error("Too many attempts. Try again after the current code expires.");
      return { code: startCode(active.codeNonce), expiresAt: active.codeExpiresAt.toISOString() };
    }
    const nonce = randomUUID();
    const expiresAt = new Date(now.getTime() + codeDuration);
    await transaction.update(visit).set({ codeNonce: nonce, codeExpiresAt: expiresAt, codeAttempts: 0 }).where(eq(visit.id, active.id));
    return { code: startCode(nonce), expiresAt: expiresAt.toISOString() };
  });
}

export async function changeRequest(actorId: string, data: { requestId: string; action: RequestAction; slotStart?: string; reason?: string; code?: string }) {
  const invalid = () => new Error("This action is unavailable for the current request status.");
  const badCode = await db.transaction(async (transaction) => {
    if (data.action === "propose") {
      // Serialize claims on a provider's calendar before locking any individual request.
      await transaction.select({ id: serviceProvider.userId }).from(serviceProvider).where(eq(serviceProvider.userId, actorId)).for("no key update");
    }
    const request = await lockRequest(transaction, data.requestId, actorId);
    const isProvider = request.providerId === actorId;
    const recipient = isProvider ? request.customerId : request.providerId;
    const active = await lockActiveVisit(transaction, request.id);
    const now = new Date();
    const { status } = request;
    const canRespond = status === "pending" && (!request.responseDeadline || request.responseDeadline > now);
    const setStatus = (value: Request["status"]) => transaction.update(serviceRequest).set({ status: value }).where(eq(serviceRequest.id, request.id));
    const send = (message: string) => notify(transaction, recipient, message, request.id);

    switch (data.action) {
      case "propose":
        if (!isProvider || !data.slotStart || !(canRespond || status === "accepted")) throw invalid();
        if (canRespond) {
          const [offering] = await transaction.select({ disabledAt: providerService.disabledByAdminAt }).from(providerService)
            .where(and(eq(providerService.providerId, request.providerId), eq(providerService.serviceId, request.serviceId))).for("share");
          if (!offering || offering.disabledAt || !(await providerAccountEnabled(transaction, request.providerId))) {
            throw new Error("This provider or service is unavailable for new requests.");
          }
        }
        if (active) {
          if (active.confirmedAt || active.holdUntil > now) throw invalid();
          await releaseVisit(transaction, active, now);
          await notifyHoldExpired(transaction, [request.id]);
        }
        await reserveSlot(transaction, request, data.slotStart);
        if (canRespond) await setStatus("accepted");
        await send("A provider proposed a time for your visit.");
        break;
      case "decline":
        if (!isProvider || !canRespond) throw invalid();
        await setStatus("declined");
        await send("Your request was declined. You can choose another provider.");
        break;
      case "confirm":
      case "reschedule":
        if (isProvider || status !== "accepted" || !active || active.confirmedAt || active.holdUntil <= now) throw invalid();
        if (data.action === "confirm") {
          if (!(await providerAccountEnabled(transaction, request.providerId))) throw new Error("This provider is unavailable. Choose another provider.");
          await transaction.update(visit).set({ confirmedAt: now }).where(eq(visit.id, active.id));
          await send("The customer confirmed the visit.");
        } else {
          await releaseVisit(transaction, active, now);
          await send("The customer asked for a different visit time.");
        }
        break;
      case "cancel":
      case "end": {
        const ending = data.action === "end";
        if (ending ? status !== "in_progress" : !(status === "accepted" || (!isProvider && canRespond))) throw invalid();
        if ((status !== "pending") && !data.reason) throw new Error("Enter a short reason.");
        if (active) {
          if (ending) await transaction.update(visit).set({ endedAt: now }).where(eq(visit.id, active.id));
          else await releaseVisit(transaction, active, now);
        }
        await transaction.update(serviceRequest).set({ status: ending ? "ended_early" : "cancelled", closedBy: actorId,
          closeReason: data.reason ?? null }).where(eq(serviceRequest.id, request.id));
        await send(ending ? "The visit ended early. See the request for details." : "The request was cancelled.");
        break;
      }
      case "start":
        if (!isProvider || status !== "accepted" || !active?.confirmedAt) throw invalid();
        if (!data.code || !active.codeNonce || !active.codeExpiresAt || active.codeExpiresAt <= now || active.codeAttempts >= 5) {
          throw new Error("Ask the customer for a current start code.");
        }
        if (!timingSafeEqual(Buffer.from(startCode(active.codeNonce)), Buffer.from(data.code))) {
          await transaction.update(visit).set({ codeAttempts: active.codeAttempts + 1 }).where(eq(visit.id, active.id));
          return true;
        }
        await transaction.update(visit).set({ startedAt: now, codeNonce: null, codeExpiresAt: null }).where(eq(visit.id, active.id));
        await setStatus("in_progress");
        await send("Your visit has started.");
        break;
      case "complete":
        if (!isProvider || status !== "in_progress" || !active?.startedAt) throw invalid();
        await transaction.update(visit).set({ endedAt: now }).where(eq(visit.id, active.id));
        await setStatus("completed");
        await send("Your visit was marked completed.");
        break;
    }
    return false;
  });
  if (badCode) throw new Error("The start code did not match. Check it with the customer.");
}
