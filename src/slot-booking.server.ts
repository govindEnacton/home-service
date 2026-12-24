import { and, asc, desc, eq, gt, inArray, isNotNull, isNull, lte, ne, or, sql } from "drizzle-orm";
import { unionAll } from "drizzle-orm/pg-core";
import { db } from "@/db";
import { bookingPayment, customerProfile, providerAvailability, providerService, providerServiceArea, service, serviceFeedback, servicePackage, serviceProvider, serviceRequest, slotBooking, slotBookingOffer, user, visit } from "@/db/schema";
import { pilotPins } from "./storefront-catalog";
import { nonRefundableBooking, type SlotBookingStatus } from "./slot-booking-status";
import type { BookingGroup } from "./provider-pages";
import { notify, reserveSlot } from "./workflow.server";
import { visitCodeLifetime, visitCodeResendDelay } from "./visit-code-timing";

export const bookingSearchWindowMs = 5 * 60_000;
const checkoutMs = 10 * 60_000;
const windowMs = 14 * 24 * 60 * 60_000;

function openings(database: Pick<typeof db, "select">, serviceId: string, minutes: number, pin: string, now: Date, startsAt?: Date, providerId?: string) {
  return database.select({ providerId: providerAvailability.providerId, startsAt: providerAvailability.startsAt, endsAt: providerAvailability.endsAt })
    .from(providerAvailability)
    .innerJoin(serviceProvider, eq(serviceProvider.userId, providerAvailability.providerId))
    .innerJoin(providerService, eq(providerService.providerId, serviceProvider.userId))
    .innerJoin(providerServiceArea, eq(providerServiceArea.providerId, serviceProvider.userId))
    .innerJoin(user, eq(user.id, serviceProvider.userId))
    .where(and(
      eq(providerService.serviceId, serviceId), eq(providerServiceArea.postalCode, pin),
      eq(serviceProvider.approval, "approved"), eq(providerService.approval, "approved"), eq(providerService.active, true),
      isNull(providerService.disabledByAdminAt), isNull(user.providerDisabledAt),
      eq(providerAvailability.status, "available"),
      gt(providerAvailability.startsAt, new Date(now.getTime() + (providerId ? 0 : bookingSearchWindowMs + checkoutMs))),
      lte(providerAvailability.startsAt, new Date(now.getTime() + windowMs)),
      sql`${providerAvailability.endsAt} >= ${providerAvailability.startsAt} + make_interval(mins => ${minutes})`,
      startsAt ? eq(providerAvailability.startsAt, startsAt) : undefined,
      providerId ? eq(providerAvailability.providerId, providerId) : undefined,
      sql`not exists (select 1 from visit v where v.provider_id = ${providerAvailability.providerId} and v.starts_at = ${providerAvailability.startsAt}
        and v.released_at is null and (v.confirmed_at is not null or v.hold_until > now()))`,
    ));
}

export async function findPackageSlots(packageInfo: { serviceId: string; minutes: number }, pin: string, limit?: number) {
  if (!pilotPins.includes(pin)) return [];
  const eligible = openings(db, packageInfo.serviceId, packageInfo.minutes, pin, new Date()).as("eligible_slots");
  const slots = db.selectDistinct({ startsAt: eligible.startsAt }).from(eligible).orderBy(asc(eligible.startsAt));
  return limit ? slots.limit(limit) : slots;
}

export async function createPackageBooking(customerId: string, input: {
  id: string; slug: string; pin: string; startsAt: string; name: string; phone: string; address: string;
}) {
  if (!pilotPins.includes(input.pin)) throw new Error("Choose a PIN in the Surat pilot area.");
  const startsAt = new Date(input.startsAt);
  return db.transaction(async (transaction) => {
    await transaction.select({ id: user.id }).from(user).where(eq(user.id, customerId)).for("update");
    const [previous] = await transaction.select({ id: slotBooking.id }).from(slotBooking)
      .where(and(eq(slotBooking.id, input.id), eq(slotBooking.customerId, customerId)));
    if (previous) return previous;
    const [selected] = await transaction.select().from(servicePackage).where(eq(servicePackage.slug, input.slug));
    if (!selected?.testAmount) throw new Error("Booking is unavailable for this service.");
    const now = new Date();
    const candidates = await openings(transaction, selected.serviceId, selected.minutes, input.pin, now, startsAt)
      .orderBy(asc(providerAvailability.providerId)).limit(3).for("share", { of: [providerService, user] });
    if (!candidates.length) throw new Error("That time is no longer available. Choose another slot.");

    await transaction.update(user).set({ name: input.name, phone: input.phone }).where(eq(user.id, customerId));
    await transaction.insert(customerProfile).values({ userId: customerId, address: input.address, postalCode: input.pin })
      .onConflictDoUpdate({ target: customerProfile.userId, set: { address: input.address, postalCode: input.pin } });
    await transaction.insert(slotBooking).values({
      id: input.id, customerId, serviceId: selected.serviceId, packageSlug: selected.slug,
      quotedAmount: selected.testAmount, durationMinutes: selected.minutes, address: input.address, postalCode: input.pin, startsAt,
      responseDeadline: new Date(now.getTime() + bookingSearchWindowMs),
    });
    await transaction.insert(slotBookingOffer).values(candidates.map(({ providerId }) => ({ bookingId: input.id, providerId })));
    for (const { providerId } of candidates) await notify(transaction, providerId, `New ${selected.name} offer in Incoming requests.`);
    return { id: input.id };
  });
}

export const packageBookingStatus = sql<SlotBookingStatus>`case
      when ${slotBooking.cancelledAt} is not null then 'cancelled'
      when ${visit.confirmedAt} is not null and ${visit.releasedAt} is null then
        case when ${visit.endedAt} is not null then 'completed' when ${visit.startedAt} is not null then 'in_progress' else 'confirmed' end
      when ${slotBooking.requestId} is not null then
        case when ${visit.releasedAt} is null and ${visit.holdUntil} > now() then 'awaiting_payment' else 'hold_expired' end
      when ${slotBooking.expiredAt} is not null or ${slotBooking.responseDeadline} <= now() then 'unmatched'
      else 'searching' end`;

function customerSlotBookings(customerId: string, id?: string) {
  return db.select({
    id: slotBooking.id, startsAt: slotBooking.startsAt, postalCode: slotBooking.postalCode, packageSlug: slotBooking.packageSlug,
    packageName: sql<string>`${servicePackage.name}`.as("package_name"), quotedAmount: slotBooking.quotedAmount,
    status: packageBookingStatus.as("booking_status"),
    address: slotBooking.address,
    responseDeadline: slotBooking.responseDeadline, expiredAt: slotBooking.expiredAt, cancelledAt: slotBooking.cancelledAt,
    requestId: slotBooking.requestId, holdUntil: visit.holdUntil, releasedAt: visit.releasedAt, confirmedAt: visit.confirmedAt, provider: user.name,
    startedAt: visit.startedAt, endedAt: visit.endedAt, codeRequested: sql<boolean>`${visit.codeExpiresAt} is not null`,
    codeAvailable: sql<boolean>`coalesce(${visit.codeNonce} is not null and ${visit.codeExpiresAt} > now() and ${visit.codeAttempts} < 5, false)`,
    paymentStatus: bookingPayment.status, paymentAmount: bookingPayment.amount,
    feedback: { requestId: serviceFeedback.requestId, rating: serviceFeedback.rating, comment: serviceFeedback.comment },
  }).from(slotBooking)
    .innerJoin(servicePackage, eq(servicePackage.slug, slotBooking.packageSlug))
    .leftJoin(serviceRequest, eq(serviceRequest.id, slotBooking.requestId))
    .leftJoin(visit, eq(visit.requestId, slotBooking.requestId))
    .leftJoin(user, eq(user.id, serviceRequest.providerId))
    .leftJoin(bookingPayment, eq(bookingPayment.bookingId, slotBooking.id))
    .leftJoin(serviceFeedback, eq(serviceFeedback.requestId, slotBooking.requestId))
    .where(and(eq(slotBooking.customerId, customerId), id ? eq(slotBooking.id, id) : undefined));
}

export async function readSlotBooking(customerId: string, id: string) {
  const [entry] = await customerSlotBookings(customerId, id);
  return entry ?? null;
}

const customerBookingPageSize = 6;
const bookingStatuses: Record<BookingGroup, string[]> = {
  active: ["searching", "awaiting_payment", "confirmed", "in_progress", "pending", "accepted"],
  completed: ["completed"],
  cancelled: ["cancelled", "unmatched", "hold_expired", "expired", "declined", "ended_early"],
};

export async function listCustomerBookings(customerId: string, group: BookingGroup, page: number) {
  const slots = customerSlotBookings(customerId).as("customer_slots");
  const current = db.select({ id: slots.id, startsAt: sql<Date | null>`${slots.startsAt}`.mapWith((value): Date | null => new Date(String(value))).as("visit_start"),
    provider: slots.provider, title: sql<string>`${slots.packageName}`.as("booking_title"), status: sql<string>`${slots.status}`.as("status"),
    payment: sql<typeof bookingPayment.$inferSelect.status | null>`${slots.paymentStatus}`.as("payment_status"),
    createdAt: sql<Date>`${slots.responseDeadline}`.as("booking_date"), pilot: sql<boolean>`true`.as("pilot") }).from(slots);
  const legacy = db.select({ id: serviceRequest.id, startsAt: visit.startsAt, provider: user.name, title: service.name,
    status: sql<string>`${serviceRequest.status}::text`, payment: sql<typeof bookingPayment.$inferSelect.status | null>`null`,
    createdAt: serviceRequest.createdAt, pilot: sql<boolean>`false` })
    .from(serviceRequest).innerJoin(service, eq(service.id, serviceRequest.serviceId)).innerJoin(user, eq(user.id, serviceRequest.providerId))
    .leftJoin(visit, and(eq(visit.requestId, serviceRequest.id), isNull(visit.releasedAt)))
    .where(and(eq(serviceRequest.customerId, customerId), sql`not exists (select 1 from slot_booking b where b.request_id = ${serviceRequest.id})`));
  const history = unionAll(current, legacy).as("booking_history");
  const entries = await db.select().from(history).where(inArray(history.status, bookingStatuses[group]))
    .orderBy(desc(history.createdAt), desc(history.id)).limit(customerBookingPageSize + 1).offset((page - 1) * customerBookingPageSize);
  return { entries: entries.slice(0, customerBookingPageSize), hasNext: entries.length > customerBookingPageSize };
}

export async function leaveSlotBookingFeedback(customerId: string, { id, rating, comment }: { id: string; rating?: number; comment?: string }) {
  await db.transaction(async (transaction) => {
    const [booking] = await transaction.select({ requestId: serviceRequest.id, providerId: serviceRequest.providerId }).from(slotBooking)
      .innerJoin(serviceRequest, eq(serviceRequest.id, slotBooking.requestId))
      .where(and(eq(slotBooking.id, id), eq(slotBooking.customerId, customerId), eq(serviceRequest.status, "completed")));
    if (!booking) throw new Error("Feedback is available after the visit is complete.");
    const [saved] = await transaction.insert(serviceFeedback).values({ requestId: booking.requestId, customerId, rating: rating ?? null, comment: comment || null })
      .onConflictDoNothing().returning({ requestId: serviceFeedback.requestId });
    if (saved) await notify(transaction, booking.providerId, "You received new service feedback.");
  });
}

const incomingOffer = and(isNull(slotBooking.requestId), isNull(slotBooking.cancelledAt), isNull(slotBooking.expiredAt), gt(slotBooking.responseDeadline, sql`now()`));
const openOffersFor = (providerId: string) => and(eq(slotBookingOffer.providerId, providerId), isNull(slotBookingOffer.declinedAt));
const notDisabledOffer = sql`not exists (select 1 from provider_service ps where ps.provider_id = ${slotBookingOffer.providerId}
  and ps.service_id = ${slotBooking.serviceId} and ps.disabled_by_admin_at is not null)`;

export function listIncomingOfferDeadlines(providerId: string) {
  return db.select({ deadline: slotBooking.responseDeadline }).from(slotBookingOffer)
    .innerJoin(slotBooking, eq(slotBookingOffer.bookingId, slotBooking.id))
    .where(and(openOffersFor(providerId), incomingOffer, notDisabledOffer));
}

export function listProviderSlotOffers(providerId: string) {
  return db.select({ id: slotBooking.id, pin: slotBooking.postalCode, startsAt: slotBooking.startsAt,
    endsAt: visit.endsAt, packageName: servicePackage.name,
    responseDeadline: slotBooking.responseDeadline, holdUntil: visit.holdUntil, confirmedAt: visit.confirmedAt, cancelledAt: slotBooking.cancelledAt,
    startedAt: visit.startedAt, endedAt: visit.endedAt, paymentStatus: bookingPayment.status,
    codeExpiresAt: sql<Date | null>`case when ${visit.codeNonce} is not null then ${visit.codeExpiresAt} end`.mapWith(visit.codeExpiresAt),
    codeResendAt: sql<Date | null>`${visit.codeExpiresAt} - ${visitCodeLifetime - visitCodeResendDelay} * interval '1 millisecond'`.mapWith(visit.codeExpiresAt),
    visitAddress: sql<string | null>`case when ${visit.confirmedAt} is not null and ${slotBooking.cancelledAt} is null then ${slotBooking.address} end` })
    .from(slotBookingOffer).innerJoin(slotBooking, eq(slotBookingOffer.bookingId, slotBooking.id))
    .innerJoin(servicePackage, eq(servicePackage.slug, slotBooking.packageSlug))
    .leftJoin(visit, eq(visit.requestId, slotBooking.requestId))
    .leftJoin(bookingPayment, eq(bookingPayment.bookingId, slotBooking.id))
    .where(and(openOffersFor(providerId), or(
      and(incomingOffer, notDisabledOffer),
      and(eq(visit.providerId, providerId), or(isNotNull(slotBooking.cancelledAt),
        and(isNull(visit.releasedAt), or(isNotNull(visit.confirmedAt), gt(visit.holdUntil, sql`now()`))))),
    )))
    .orderBy(asc(slotBooking.startsAt));
}

export async function respondToSlotOffer(providerId: string, id: string, decision: "accept" | "decline") {
  return db.transaction(async (transaction) => {
    const [booking] = await transaction.select().from(slotBooking).where(eq(slotBooking.id, id)).for("update");
    const [offer] = await transaction.select().from(slotBookingOffer)
      .where(and(eq(slotBookingOffer.bookingId, id), eq(slotBookingOffer.providerId, providerId)));
    if (!booking || !offer) throw new Error("This offer is unavailable.");
    if (booking.requestId) {
      const [accepted] = await transaction.select({ providerId: serviceRequest.providerId }).from(serviceRequest)
        .where(eq(serviceRequest.id, booking.requestId));
      return { accepted: decision === "accept" && accepted?.providerId === providerId && !booking.cancelledAt };
    }
    const now = new Date();
    if (booking.expiredAt || booking.cancelledAt || offer.declinedAt || booking.responseDeadline <= now) {
      return { accepted: false };
    }
    if (decision === "decline") {
      await transaction.update(slotBookingOffer).set({ declinedAt: now })
        .where(and(eq(slotBookingOffer.bookingId, id), eq(slotBookingOffer.providerId, providerId)));
      const [remaining] = await transaction.select({ id: slotBookingOffer.providerId }).from(slotBookingOffer)
        .where(and(eq(slotBookingOffer.bookingId, id), isNull(slotBookingOffer.declinedAt))).limit(1);
      if (!remaining) {
        await transaction.update(slotBooking).set({ expiredAt: now }).where(eq(slotBooking.id, id));
        await notify(transaction, booking.customerId, "No provider accepted your requested slot. Choose another time.");
      }
      return { accepted: false };
    }

    const [slot] = await openings(transaction, booking.serviceId, booking.durationMinutes, booking.postalCode, now, booking.startsAt, providerId)
      .for("share", { of: [serviceProvider, providerService, providerServiceArea, user] });
    if (!slot) throw new Error("This time is no longer free on your calendar.");
    const [selected] = await transaction.select({ name: servicePackage.name }).from(servicePackage).where(eq(servicePackage.slug, booking.packageSlug));
    const [request] = await transaction.insert(serviceRequest).values({
      customerId: booking.customerId, providerId, serviceId: booking.serviceId, address: booking.address, postalCode: booking.postalCode,
      description: selected.name, responseDeadline: booking.responseDeadline,
    }).returning({ id: serviceRequest.id, providerId: serviceRequest.providerId });
    await reserveSlot(transaction, request, booking.startsAt.toISOString(), checkoutMs, booking.durationMinutes);
    if (booking.responseDeadline <= new Date()) throw new Error("This offer expired while you were accepting it.");
    await transaction.update(serviceRequest).set({ status: "accepted" }).where(eq(serviceRequest.id, request.id));
    await transaction.update(slotBooking).set({ requestId: request.id }).where(eq(slotBooking.id, id));
    await notify(transaction, booking.customerId, `A provider accepted your ${selected.name} request. Your slot is held.`);
    const others = await transaction.select({ providerId: slotBookingOffer.providerId }).from(slotBookingOffer)
      .where(and(eq(slotBookingOffer.bookingId, id), isNull(slotBookingOffer.declinedAt), ne(slotBookingOffer.providerId, providerId)));
    for (const other of others) await notify(transaction, other.providerId, `Another provider accepted the ${selected.name} offer.`);
    return { accepted: true };
  });
}

export async function cancelSlotBooking(customerId: string, id: string) {
  await db.transaction(async (transaction) => {
    const [booking] = await transaction.select().from(slotBooking)
      .where(and(eq(slotBooking.id, id), eq(slotBooking.customerId, customerId))).for("update");
    if (!booking) throw new Error("This booking is unavailable.");
    if (booking.cancelledAt) return;
    const now = new Date();
    if (booking.requestId) {
      const [payment] = await transaction.select({ status: bookingPayment.status }).from(bookingPayment).where(eq(bookingPayment.bookingId, id));
      if (payment?.status === "paid") throw new Error(nonRefundableBooking);
      const [released] = await transaction.update(visit).set({ releasedAt: now, codeNonce: null, codeExpiresAt: null })
        .where(and(eq(visit.requestId, booking.requestId), isNull(visit.releasedAt), isNull(visit.startedAt),
          isNull(visit.confirmedAt), gt(visit.holdUntil, now))).returning({ providerId: visit.providerId });
      if (!released) throw new Error("This booking can no longer be cancelled here.");
      await transaction.update(serviceRequest).set({ status: "cancelled", closedBy: customerId, closeReason: "Cancelled by the customer before payment" })
        .where(eq(serviceRequest.id, booking.requestId));
      await notify(transaction, released.providerId, "The customer cancelled the booking.");
    } else {
      if (booking.expiredAt || booking.responseDeadline <= now) throw new Error("This offer already expired.");
      const offers = await transaction.select({ providerId: slotBookingOffer.providerId }).from(slotBookingOffer)
        .where(and(eq(slotBookingOffer.bookingId, id), isNull(slotBookingOffer.declinedAt)));
      for (const offer of offers) await notify(transaction, offer.providerId, "The customer withdrew the booking offer.");
    }
    await transaction.update(slotBooking).set({ cancelledAt: now }).where(eq(slotBooking.id, id));
  });
}
