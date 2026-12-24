import { createServerFn } from "@tanstack/react-start";
import { getCookie, getRequestHeaders, getRequestUrl, setCookie, setResponseHeader, setResponseStatus } from "@tanstack/react-start/server";
import { notFound, redirect } from "@tanstack/react-router";
import { and, asc, desc, eq, inArray, isNotNull, isNull, ne, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { adminProfile, categorySuggestion, customerProfile, notification, providerAccessEvent, providerSetupDraft, providerAvailability, providerService, providerServiceArea, service, serviceFeedback, servicePackage, serviceProvider, serviceRequest, session, slotBooking, user, visit } from "@/db/schema";
import { auth, getActiveSession } from "@/lib/auth";
import { emailCustomerAuth } from "@/lib/customer-auth.server";
import { coverage, formatProviderAddress, isAvailabilityHour, offeringSelection, phoneNumber, postalCode, setupAnswer, timeSlot } from "./provider-details";
import { bookingGroups, providerPages, type BookingGroup, type ProviderPage } from "./provider-pages";
import { changeRequest, issueStartCode, notify, notifyAdmin } from "./workflow.server";
import { pinPattern, pilotPins, serviceSlugPattern } from "./storefront-catalog";
import { findPackageSlots, listCustomerBookings, listIncomingOfferDeadlines, listProviderSlotOffers } from "./slot-booking.server";
import { adminApprovalSearch, adminBookingSearch, adminOverviewSearch, adminPaymentSearch, adminProviderProfileSearch, adminProviderSearch } from "./admin-pages";
import { readAdminBookings, readAdminOverview, readAdminPayments, readAdminProvider, readAdminProviders, readAdminReviews } from "./admin-workspace.server";

const text = (max: number) => z.string().trim().min(1).max(max);
const uuid = z.uuid();

async function hasAdminProfile(id: string) {
  const [profile] = await db.select({ userId: adminProfile.userId }).from(adminProfile).where(eq(adminProfile.userId, id));
  return Boolean(profile);
}

function denyAdminAccess(): never {
  setResponseStatus(403);
  throw new Error("Admin access is required.");
}

async function requireUser(role?: "customer" | "provider" | "admin", destination?: { page: ProviderPage; hash?: string; status?: BookingGroup }) {
  const session = await getActiveSession(getRequestHeaders());
  if (!session && destination) {
    throw redirect({ to: "/provider/login", search: { next: destination.page, status: destination.status }, hash: destination.hash, replace: true });
  }
  if (!session) throw redirect({ to: role === "admin" ? "/admin/login" : role === "provider" ? "/provider/login" : "/login" });
  if (role && session.user.role !== role) {
    if (role === "admin") denyAdminAccess();
    throw new Response("Forbidden", { status: 403 });
  }
  if (session.user.role === "admin" && !(await hasAdminProfile(session.user.id))) denyAdminAccess();
  return session.user;
}

function discoverableOfferings(database: Pick<typeof db, "select">, serviceId: string, postal: string, providerId?: string) {
  return database.select({ providerId: serviceProvider.userId, name: user.name,
    nextSlot: sql<string | null>`(select to_json(min(a.starts_at)) #>> '{}' from provider_availability a
      where a.provider_id = ${serviceProvider.userId} and a.starts_at > now() and a.status = 'available'
      and not exists (select 1 from visit v where v.provider_id = a.provider_id and v.starts_at = a.starts_at
        and v.released_at is null and (v.confirmed_at is not null or v.hold_until > now())))`,
  })
    .from(providerService)
    .innerJoin(serviceProvider, eq(serviceProvider.userId, providerService.providerId))
    .innerJoin(providerServiceArea, eq(providerServiceArea.providerId, serviceProvider.userId))
    .innerJoin(user, eq(user.id, serviceProvider.userId))
    .where(and(
      eq(providerService.active, true),
      isNull(providerService.disabledByAdminAt),
      isNull(user.providerDisabledAt),
      eq(providerService.approval, "approved"),
      eq(serviceProvider.approval, "approved"),
      eq(providerService.serviceId, serviceId),
      eq(providerServiceArea.postalCode, postal),
      providerId ? eq(serviceProvider.userId, providerId) : undefined,
    ));
}

const storefrontPinCookie = "home-service-pin";
const indianPin = z.string().trim().regex(pinPattern, "Enter a six-digit PIN code.");

async function storefrontLocation() {
  setResponseHeader("Cache-Control", "private, no-store");
  const account = (await getActiveSession(getRequestHeaders()))?.user;
  const [profile] = account?.role === "customer"
    ? await db.select({ pin: customerProfile.postalCode }).from(customerProfile).where(eq(customerProfile.userId, account.id))
    : [];
  const guestPin = indianPin.safeParse(getCookie(storefrontPinCookie)).data;
  const pin = indianPin.safeParse(profile?.pin).data ?? guestPin;
  return { role: account?.role, pin, guestPinToSave: account?.role === "customer" && !profile?.pin ? guestPin : undefined };
}

function storefrontPackages() {
  return db.select({ slug: servicePackage.slug, name: servicePackage.name, description: servicePackage.description,
    serviceId: servicePackage.serviceId, minutes: servicePackage.minutes, testAmount: servicePackage.testAmount, category: service.name })
    .from(servicePackage).innerJoin(service, eq(service.id, servicePackage.serviceId));
}

export const getStorefront = createServerFn({ method: "GET" }).handler(storefrontLocation);

export const getStorefrontCatalog = createServerFn({ method: "GET" }).handler(async () => {
  const [location, packages] = await Promise.all([storefrontLocation(), storefrontPackages().orderBy(asc(servicePackage.name))]);
  return { ...location, packages };
});

export const getStorefrontService = createServerFn({ method: "GET" })
  .validator(z.object({ slug: z.string().max(80).regex(serviceSlugPattern) }))
  .handler(async ({ data }) => {
    const [location, packages] = await Promise.all([storefrontLocation(), storefrontPackages().where(eq(servicePackage.slug, data.slug))]);
    const [entry] = packages;
    let availability: "no-pin" | "outside-pilot" | "not-open" | "available" | "no-times" | "check-failed" = entry?.testAmount ? "no-pin" : "not-open";
    if (entry?.testAmount && location.pin) {
      if (!pilotPins.includes(location.pin)) availability = "outside-pilot";
      else {
        try { availability = (await findPackageSlots(entry, location.pin, 1)).length ? "available" : "no-times"; }
        catch { availability = "check-failed"; }
      }
    }
    return { ...location, entry, availability };
  });

export const getPackageBookingOptions = createServerFn({ method: "GET" })
  .validator(z.object({ slug: z.string().max(80).regex(serviceSlugPattern), pin: indianPin.optional() }))
  .handler(async ({ data }) => {
    const [location, [entry]] = await Promise.all([storefrontLocation(), storefrontPackages().where(eq(servicePackage.slug, data.slug))]);
    const pin = data.pin ?? location.pin;
    const slots = entry?.testAmount && pin ? await findPackageSlots(entry, pin) : [];
    return { ...location, pin, entry, slots };
  });

export const saveStorefrontPin = createServerFn({ method: "POST" })
  .validator(z.object({ pin: indianPin, useGuestDefault: z.boolean().optional() }))
  .handler(async ({ data }) => {
    const account = (await getActiveSession(getRequestHeaders()))?.user;
    if (data.useGuestDefault && (account?.role !== "customer" || getCookie(storefrontPinCookie) !== data.pin)) return;
    if (account?.role === "customer") {
      await db.insert(customerProfile).values({ userId: account.id, postalCode: data.pin })
        .onConflictDoUpdate({ target: customerProfile.userId, set: { postalCode: data.pin },
          setWhere: data.useGuestDefault ? isNull(customerProfile.postalCode) : undefined });
    }
    if (!data.useGuestDefault) {
      setCookie(storefrontPinCookie, data.pin, {
        path: "/", sameSite: "lax", httpOnly: true, secure: getRequestUrl().protocol === "https:", maxAge: 60 * 60 * 24 * 180,
      });
    }
  });

function requestsFor(accountId: string, isProvider: boolean) {
  const contactVisible = sql`(${serviceRequest.status} in ('accepted', 'in_progress', 'completed', 'ended_early')
    or (${serviceRequest.status} = 'cancelled' and ${serviceRequest.respondedAt} is not null))`;
  return db.select({
    id: serviceRequest.id, serviceId: serviceRequest.serviceId, description: serviceRequest.description,
    status: serviceRequest.status, postalCode: serviceRequest.postalCode, serviceName: service.name,
    respondedAt: serviceRequest.respondedAt, deadline: serviceRequest.responseDeadline, reason: serviceRequest.closeReason,
    otherName: isProvider ? sql<string | null>`case when ${contactVisible} then ${user.name} end` : user.name,
    otherPhone: sql<string | null>`case when ${contactVisible} then ${user.phone} end`,
    address: isProvider ? sql<string | null>`case when ${contactVisible} then ${serviceRequest.address} end` : serviceRequest.address,
    visit: { id: visit.id, startsAt: visit.startsAt, endsAt: visit.endsAt, holdUntil: visit.holdUntil, confirmedAt: visit.confirmedAt },
  }).from(serviceRequest).innerJoin(service, eq(service.id, serviceRequest.serviceId))
    .innerJoin(user, eq(user.id, isProvider ? serviceRequest.customerId : serviceRequest.providerId))
    .leftJoin(visit, and(eq(visit.requestId, serviceRequest.id), isNull(visit.releasedAt)))
    .where(and(eq(isProvider ? serviceRequest.providerId : serviceRequest.customerId, accountId),
      sql`not exists (select 1 from slot_booking b where b.request_id = ${serviceRequest.id})`))
    .orderBy(desc(serviceRequest.createdAt));
}

function readInbox(accountId: string) {
  return db.select({ id: notification.id, message: notification.message, requestId: notification.requestId,
    readAt: notification.readAt, createdAt: notification.createdAt, bookingId: slotBooking.id })
    .from(notification)
    .leftJoin(slotBooking, and(eq(slotBooking.requestId, notification.requestId), eq(slotBooking.customerId, accountId)))
    .where(eq(notification.recipientId, accountId))
    .orderBy(desc(sql`${notification.readAt} is null`), desc(notification.createdAt)).limit(30);
}

export const getAdminHeader = createServerFn({ method: "GET" }).handler(async () => {
  setResponseHeader("Cache-Control", "private, no-store");
  const session = await getActiveSession(getRequestHeaders());
  if (!session) throw redirect({ to: "/admin/login" });
  const account = session.user;
  if (account.role === "provider") throw redirect({ to: "/provider/$view", params: { view: "overview" } });
  if (account.role !== "admin") throw redirect({ to: "/" });
  if (!(await hasAdminProfile(account.id))) throw notFound({ routeId: "/admin" });
  const [inbox, [queues]] = await Promise.all([
    readInbox(account.id),
    db.execute<{ profiles: number; offerings: number; categories: number }>(sql`select
      (select count(*)::int from ${serviceProvider} where ${serviceProvider.approval} = 'pending') as profiles,
      (select count(*)::int from ${providerService} where ${providerService.approval} = 'pending' and ${providerService.active}) as offerings,
      (select count(*)::int from ${categorySuggestion} where ${categorySuggestion.approval} = 'pending') as categories`),
  ]);
  return { name: account.name, inbox, queues };
});

export const getAdminOverview = createServerFn({ method: "GET" }).validator(adminOverviewSearch).handler(async ({ data }) => {
  setResponseHeader("Cache-Control", "private, no-store");
  await requireUser("admin");
  return readAdminOverview(data);
});

export const getAdminReviews = createServerFn({ method: "GET" }).validator(adminApprovalSearch).handler(async ({ data }) => {
  setResponseHeader("Cache-Control", "private, no-store");
  await requireUser("admin");
  return readAdminReviews(data);
});

export const getAdminBookings = createServerFn({ method: "GET" }).validator(adminBookingSearch).handler(async ({ data }) => {
  setResponseHeader("Cache-Control", "private, no-store");
  await requireUser("admin");
  return readAdminBookings(data);
});

export const getAdminPayments = createServerFn({ method: "GET" }).validator(adminPaymentSearch).handler(async ({ data }) => {
  setResponseHeader("Cache-Control", "private, no-store");
  await requireUser("admin");
  return readAdminPayments(data);
});

export const getAdminProviders = createServerFn({ method: "GET" }).validator(adminProviderSearch).handler(async ({ data }) => {
  setResponseHeader("Cache-Control", "private, no-store");
  await requireUser("admin");
  return readAdminProviders(data);
});

export const getAdminProvider = createServerFn({ method: "GET" })
  .validator(adminProviderProfileSearch.extend({ providerId: uuid }))
  .handler(async ({ data }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    await requireUser("admin");
    return readAdminProvider(data.providerId, data);
  });

export const setAdminProviderAccess = createServerFn({ method: "POST" })
  .validator(z.object({ providerId: uuid, serviceId: uuid.optional(), enabled: z.boolean(), reason: z.string().trim().max(400).optional() }))
  .handler(async ({ data }) => {
    const admin = await requireUser("admin");
    if (!data.enabled && !data.reason) throw new Error("Enter a reason for disabling access.");
    await db.transaction(async (transaction) => {
      const disabledAt = data.enabled ? null : new Date();
      let serviceName: string | undefined;
      if (data.serviceId) {
        const [changed] = await transaction.update(providerService).set({ disabledByAdminAt: disabledAt })
          .where(and(eq(providerService.providerId, data.providerId), eq(providerService.serviceId, data.serviceId),
            eq(providerService.approval, "approved"), data.enabled ? isNotNull(providerService.disabledByAdminAt) : isNull(providerService.disabledByAdminAt)))
          .returning({ serviceId: providerService.serviceId });
        if (!changed) return;
        const [offering] = await transaction.select({ name: service.name }).from(service).where(eq(service.id, changed.serviceId));
        serviceName = offering.name;
      } else {
        const [changed] = await transaction.update(user).set({ providerDisabledAt: disabledAt })
          .where(and(eq(user.id, data.providerId), eq(user.role, "provider"), data.enabled ? isNotNull(user.providerDisabledAt) : isNull(user.providerDisabledAt)))
          .returning({ id: user.id });
        if (!changed) return;
        if (!data.enabled) await transaction.delete(session).where(eq(session.userId, data.providerId));
      }
      await transaction.insert(providerAccessEvent).values({
        providerId: data.providerId, adminId: admin.id, serviceName, enabled: data.enabled, reason: data.enabled ? null : data.reason,
      });
      await notify(transaction, data.providerId, `${serviceName ?? "Your provider account"} was ${data.enabled ? "enabled" : "disabled"} by an admin.`);
    });
  });

const readCustomerProfile = (id: string) => db.select({ address: customerProfile.address, postalCode: customerProfile.postalCode })
  .from(customerProfile).where(eq(customerProfile.userId, id));

async function requireCustomerPage(destination: "bookings" | "profile") {
  setResponseHeader("Cache-Control", "private, no-store");
  const account = (await getActiveSession(getRequestHeaders()))?.user;
  if (!account) throw redirect({ to: "/login", search: { next: destination } });
  if (account.role !== "customer") throw redirect({ to: "/dashboard" });
  return account;
}

export const getCustomerBookings = createServerFn({ method: "GET" })
  .validator(z.object({ status: z.enum(bookingGroups), page: z.number().int().min(1).max(1_000_000) }))
  .handler(async ({ data }) => {
    const account = await requireCustomerPage("bookings");
    const [bookings, inbox] = await Promise.all([listCustomerBookings(account.id, data.status, data.page), readInbox(account.id)]);
    return { ...bookings, inbox };
  });

export const getCustomerProfile = createServerFn({ method: "GET" }).handler(async () => {
  setResponseHeader("Cache-Control", "private, no-store");
  const account = await requireCustomerPage("profile");
  const [[profile], inbox] = await Promise.all([readCustomerProfile(account.id), readInbox(account.id)]);
  return { profile, inbox, name: account.name, phone: account.phone, email: account.email, canChangeEmail: emailCustomerAuth };
});

export const getWorkspace = createServerFn({ method: "GET" })
  .validator(z.object({ serviceId: uuid.optional(), postalCode: postalCode.optional(), providerPage: z.enum(providerPages).optional(), hash: z.string().optional(), status: z.enum(bookingGroups).optional() }))
  .handler(async ({ data }) => {
    setResponseHeader("Cache-Control", "private, no-store");
    const account = await requireUser(undefined, data.providerPage ? { page: data.providerPage, hash: data.hash, status: data.status } : undefined);
    if (data.providerPage && account.role !== "provider") throw redirect({ to: "/dashboard", replace: true });
    if (account.role === "admin") throw redirect({ to: "/admin", replace: true });
    const viewer = { name: account.name, phone: account.phone };
    const inbox = await readInbox(account.id);
    const catalog = await db.select().from(service).orderBy(asc(service.name));
    if (account.role === "provider") {
      const [profiles, areas, offerings, requests, slots, suggestions, feedback, slotOffers, incomingOffers] = await Promise.all([
        db.select({ address: serviceProvider.address, approval: serviceProvider.approval, reason: serviceProvider.rejectionReason })
          .from(serviceProvider).where(eq(serviceProvider.userId, account.id)),
        db.select({ postalCode: providerServiceArea.postalCode }).from(providerServiceArea)
          .where(eq(providerServiceArea.providerId, account.id)).orderBy(asc(providerServiceArea.postalCode)),
        db.select({ id: service.id, name: service.name, active: providerService.active, approval: providerService.approval,
          reason: providerService.rejectionReason, disabledByAdminAt: providerService.disabledByAdminAt })
          .from(providerService).innerJoin(service, eq(service.id, providerService.serviceId))
          .where(eq(providerService.providerId, account.id)).orderBy(asc(service.name)),
        requestsFor(account.id, true),
        db.select({ startsAt: providerAvailability.startsAt, endsAt: providerAvailability.endsAt, status: providerAvailability.status, reserved: sql<boolean>`exists (
          select 1 from visit v where v.provider_id = ${providerAvailability}.${sql.identifier("provider_id")}
          and v.starts_at = ${providerAvailability}.${sql.identifier("starts_at")}
          and v.released_at is null and (v.confirmed_at is not null or v.hold_until > now()))` })
          .from(providerAvailability).where(eq(providerAvailability.providerId, account.id))
          .orderBy(asc(providerAvailability.startsAt)),
        db.select({ id: categorySuggestion.id, name: categorySuggestion.name, approval: categorySuggestion.approval, reason: categorySuggestion.rejectionReason })
          .from(categorySuggestion).where(eq(categorySuggestion.providerId, account.id)).orderBy(asc(categorySuggestion.name)),
        data.providerPage === "feedback" ? db.select({
          requestId: serviceFeedback.requestId, serviceName: sql<string>`coalesce(${servicePackage.name}, ${service.name})`, customerName: user.name, rating: serviceFeedback.rating,
          comment: serviceFeedback.comment, createdAt: serviceFeedback.createdAt,
        }).from(serviceFeedback).innerJoin(serviceRequest, eq(serviceFeedback.requestId, serviceRequest.id))
          .innerJoin(service, eq(serviceRequest.serviceId, service.id))
          .innerJoin(user, eq(serviceFeedback.customerId, user.id))
          .leftJoin(slotBooking, eq(slotBooking.requestId, serviceRequest.id))
          .leftJoin(servicePackage, eq(servicePackage.slug, slotBooking.packageSlug))
          .where(eq(serviceRequest.providerId, account.id)).orderBy(desc(serviceFeedback.createdAt)) : [],
        data.providerPage === "incoming-requests" || data.providerPage === "bookings" || data.providerPage === "overview" || data.providerPage === "availability"
          ? listProviderSlotOffers(account.id) : [],
        listIncomingOfferDeadlines(account.id),
      ]);
      const [draft] = profiles.length ? [] : await db.select().from(providerSetupDraft).where(eq(providerSetupDraft.userId, account.id));
      return { role: "provider" as const, canChangeEmail: emailCustomerAuth, draft: draft ?? null, viewer: { ...viewer, id: account.id, email: account.email }, profile: profiles[0], areas: areas.map((area) => area.postalCode), offerings, requests, slots, suggestions, feedback, slotOffers, incomingOffers, catalog, inbox };
    }

    const [profiles, requests, matches] = await Promise.all([
      readCustomerProfile(account.id),
      requestsFor(account.id, false),
      data.serviceId && data.postalCode
        ? discoverableOfferings(db, data.serviceId, data.postalCode).orderBy(asc(user.name))
        : [],
    ]);
    return { role: "customer" as const, viewer: { ...viewer, email: account.email }, canChangeEmail: emailCustomerAuth, profile: profiles[0], requests, matches, catalog, inbox };
  });

export const saveProfile = createServerFn({ method: "POST" })
  .validator(z.object({ address: text(400), phone: phoneNumber.optional(), name: text(100).optional(), postalCode: postalCode.nullable().optional(),
    postalCodes: z.array(postalCode).max(25).default([]) }))
  .handler(async ({ data }) => {
    const account = await requireUser();
    if (account.role === "admin") throw new Response("Forbidden", { status: 403 });
    if (account.role === "customer" && !data.phone) throw new Error("Enter a phone number.");
    if (account.role === "provider" && data.postalCodes.length === 0) throw new Error("Enter at least one postal code you serve.");
    await db.transaction(async (transaction) => {
      if (data.phone !== undefined || (account.role === "customer" && data.name !== undefined)) {
        await transaction.update(user).set({ phone: data.phone, name: account.role === "customer" ? data.name : undefined })
          .where(eq(user.id, account.id));
      }
      if (account.role === "customer") {
        const location = { address: data.address, postalCode: data.postalCode };
        await transaction.insert(customerProfile).values({ userId: account.id, ...location })
          .onConflictDoUpdate({ target: customerProfile.userId, set: location });
        return;
      }
      const [previous] = await transaction.select({ approval: serviceProvider.approval }).from(serviceProvider)
        .where(eq(serviceProvider.userId, account.id)).for("update");
      if (!previous) throw new Error("Complete provider setup before editing your profile.");
      await transaction.update(serviceProvider).set({
        address: data.address,
        approval: previous.approval === "rejected" ? "pending" : previous.approval,
        rejectionReason: null,
      }).where(eq(serviceProvider.userId, account.id));
      await transaction.delete(providerServiceArea).where(eq(providerServiceArea.providerId, account.id));
      await transaction.insert(providerServiceArea).values([...new Set(data.postalCodes)].map((code) => ({ providerId: account.id, postalCode: code })));
      if (previous.approval === "rejected") await notifyAdmin(transaction, "A provider profile is ready for review.");
    });
  });

export const changeProviderPhone = createServerFn({ method: "POST" })
  .validator(z.object({ phone: phoneNumber }))
  .handler(async ({ data }) => {
    const provider = await requireUser("provider");
    await db.update(user).set({ phone: data.phone }).where(eq(user.id, provider.id));
  });

export const requestProviderEmailChange = createServerFn({ method: "POST" })
  .validator(z.object({ email: z.string().trim().toLowerCase().pipe(z.email()), password: z.string().min(1) }))
  .handler(async ({ data }) => {
    await requireUser("provider");
    if (!emailCustomerAuth) throw new Error("Email delivery is temporarily unavailable.");
    const headers = getRequestHeaders();
    await auth.api.verifyPassword({ headers, body: { password: data.password } });
    await auth.api.changeEmail({ headers, body: { newEmail: data.email, callbackURL: "/provider/profile" } });
  });

const setupRevision = z.number().int().nonnegative();
const staleDraft = "Your setup changed in another session. Reload this page to continue with the latest details.";

export const saveSetupAnswer = createServerFn({ method: "POST" })
  .validator(z.object({ revision: setupRevision, answer: setupAnswer }))
  .handler(async ({ data: { revision, answer } }) => {
    const account = await requireUser("provider");
    const { field, ...value } = answer;
    const changes = { ...("offerings" in value ? value.offerings : value), revision: revision + 1 };
    return db.transaction(async (transaction) => {
      // Serialize the first save and final submit even when no draft row exists yet.
      await transaction.select({ id: user.id }).from(user).where(eq(user.id, account.id)).for("update");
      const [profile] = await transaction.select({ id: serviceProvider.userId }).from(serviceProvider).where(eq(serviceProvider.userId, account.id));
      if (profile) throw new Error("Setup is already complete. Reload to open your dashboard.");
      if (field === "services" && answer.offerings.suggestion) {
        const [existing] = await transaction.select({ id: service.id }).from(service).where(sql`lower(${service.name}) = lower(${answer.offerings.suggestion})`);
        if (existing) throw new Error("This category is already available. Select it above.");
      }
      const saved = revision === 0
        ? await transaction.insert(providerSetupDraft).values({ userId: account.id, ...changes }).onConflictDoNothing().returning({ revision: providerSetupDraft.revision })
        : await transaction.update(providerSetupDraft).set(changes).where(and(eq(providerSetupDraft.userId, account.id), eq(providerSetupDraft.revision, revision))).returning({ revision: providerSetupDraft.revision });
      if (!saved.length) throw new Error(staleDraft);
      return saved[0].revision;
    });
  });

export const completeProviderSetup = createServerFn({ method: "POST" })
  .validator(z.object({ revision: setupRevision }))
  .handler(async ({ data: { revision } }) => {
    const account = await requireUser("provider");
    await db.transaction(async (transaction) => {
      await transaction.select({ id: user.id }).from(user).where(eq(user.id, account.id)).for("update");
      const [existing] = await transaction.select({ id: serviceProvider.userId }).from(serviceProvider).where(eq(serviceProvider.userId, account.id));
      if (existing) return;
      const [draft] = await transaction.select().from(providerSetupDraft).where(eq(providerSetupDraft.userId, account.id));
      if (!draft || draft.revision !== revision) throw new Error(staleDraft);
      const data = coverage.extend({ phone: phoneNumber, offerings: offeringSelection }).parse({ ...draft,
        offerings: { serviceIds: draft.serviceIds, suggestion: draft.suggestion } });
      await transaction.insert(serviceProvider).values({ userId: account.id, address: formatProviderAddress({ ...draft, address: data.address }) });
      await transaction.update(user).set({ phone: data.phone }).where(eq(user.id, account.id));
      await transaction.insert(providerServiceArea).values([...new Set(data.postalCodes)].map((code) => ({ providerId: account.id, postalCode: code })));
      if (data.offerings.serviceIds.length) {
        await transaction.insert(providerService).values([...new Set(data.offerings.serviceIds)].map((serviceId) => ({ providerId: account.id, serviceId })));
      }
      if (data.offerings.suggestion) {
        const name = data.offerings.suggestion;
        const [existing] = await transaction.select({ id: service.id }).from(service).where(sql`lower(${service.name}) = lower(${name})`);
        if (existing) throw new Error("This category is already available. Choose it in the Services step.");
        await transaction.insert(categorySuggestion).values({ providerId: account.id, name });
      }
      await transaction.delete(providerSetupDraft).where(eq(providerSetupDraft.userId, account.id));
      await notifyAdmin(transaction, "A provider has submitted their details for review.");
    });
  });

export const submitOffering = createServerFn({ method: "POST" })
  .validator(z.object({ serviceId: uuid }))
  .handler(async ({ data }) => {
    const account = await requireUser("provider");
    const [profile] = await db.select({ id: serviceProvider.userId }).from(serviceProvider).where(eq(serviceProvider.userId, account.id));
    if (!profile) throw new Error("Save your profile before adding offerings.");
    await db.transaction(async (transaction) => {
      const [submitted] = await transaction.insert(providerService).values({ providerId: account.id, serviceId: data.serviceId })
        .onConflictDoUpdate({ target: [providerService.providerId, providerService.serviceId],
          set: { active: true, approval: "pending", reviewedBy: null, reviewedAt: null, rejectionReason: null },
          setWhere: eq(providerService.approval, "rejected"),
        }).returning({ id: providerService.serviceId });
      if (submitted) await notifyAdmin(transaction, "A service offering is ready for review.");
    });
  });

export const reviewProvider = createServerFn({ method: "POST" })
  .validator(z.object({ providerId: uuid, serviceId: uuid.optional(), decision: z.enum(["approved", "rejected"]), reason: z.string().trim().max(400).optional() }))
  .handler(async ({ data }) => {
    const admin = await requireUser("admin");
    if (data.decision === "rejected" && !data.reason) throw new Error("Enter a reason for rejecting this item.");
    const values = { approval: data.decision, reviewedBy: admin.id, reviewedAt: new Date(), rejectionReason: data.decision === "rejected" ? data.reason : null };
    await db.transaction(async (transaction) => {
      const reviewed = data.serviceId
        ? await transaction.update(providerService).set(values).where(and(eq(providerService.providerId, data.providerId),
          eq(providerService.serviceId, data.serviceId), eq(providerService.approval, "pending"), eq(providerService.active, true))).returning({ id: providerService.providerId })
        : await transaction.update(serviceProvider).set(values).where(and(eq(serviceProvider.userId, data.providerId),
          eq(serviceProvider.approval, "pending"))).returning({ id: serviceProvider.userId });
      if (!reviewed.length) throw new Error("This item is no longer awaiting review.");
      await notify(transaction, data.providerId, `Your ${data.serviceId ? "service offering" : "provider profile"} was ${data.decision}.`);
    });
  });

export const submitRequest = createServerFn({ method: "POST" })
  .validator(z.object({
    requestId: uuid, serviceId: uuid, providerId: uuid, postalCode, address: text(400),
    description: text(1000), name: text(100), phone: phoneNumber, saveDefault: z.boolean(),
  }))
  .handler(async ({ data }) => {
    const customer = await requireUser("customer");
    const { requestId, name, phone, saveDefault, ...job } = data;
    return db.transaction(async (transaction) => {
      // Serialize retries and profile changes for the same customer.
      await transaction.select({ id: user.id }).from(user).where(eq(user.id, customer.id)).for("update");
      const [existing] = await transaction.select({ id: serviceRequest.id }).from(serviceRequest)
        .where(and(eq(serviceRequest.id, requestId), eq(serviceRequest.customerId, customer.id)));
      if (existing) return existing;

      const [offering] = await discoverableOfferings(transaction, job.serviceId, job.postalCode, job.providerId)
        .for("share", { of: [providerService, serviceProvider, providerServiceArea, user] });
      if (!offering) throw new Error("This provider is no longer available for that service and postal code.");

      await transaction.update(user).set({ name, phone }).where(eq(user.id, customer.id));
      const location = { address: job.address, postalCode: job.postalCode };
      const profile = transaction.insert(customerProfile).values({ userId: customer.id, ...location });
      if (saveDefault) await profile.onConflictDoUpdate({ target: customerProfile.userId, set: location });
      else await profile.onConflictDoUpdate({ target: customerProfile.userId, set: { address: job.address }, setWhere: isNull(customerProfile.address) });

      const [request] = await transaction.insert(serviceRequest).values({
        ...job, id: requestId, customerId: customer.id, responseDeadline: sql`now() + interval '24 hours'`,
      }).onConflictDoNothing({ target: serviceRequest.id }).returning({ id: serviceRequest.id });
      if (!request) throw new Error("Couldn’t send this request. Close the form and try again.");
      await notify(transaction, job.providerId, "You received a new service request.", request.id);
      return request;
    });
  });

export const saveAvailability = createServerFn({ method: "POST" })
  .validator(z.array(timeSlot.safeExtend({ available: z.boolean() })).min(1).max(1500)
    .refine(changes => new Set(changes.map(change => Date.parse(change.startsAt))).size === changes.length,
      "Select each time slot only once."))
  .handler(async ({ data }) => {
    const provider = await requireUser("provider");
    const changes = data.map(({ startsAt, endsAt, available }) => ({
      startsAt: new Date(startsAt), endsAt: new Date(endsAt), available,
    }));
    const starts = changes.map(change => change.startsAt);
    try {
      await db.transaction(async transaction => {
        // Proposing a visit and changing slot status take the same calendar lock.
        const [profile] = await transaction.select({ id: serviceProvider.userId }).from(serviceProvider)
          .where(eq(serviceProvider.userId, provider.id)).for("no key update");
        if (!profile) throw new Error("Save your provider profile first.");
        const slots = await transaction.select().from(providerAvailability)
          .where(and(eq(providerAvailability.providerId, provider.id), inArray(providerAvailability.startsAt, starts))).for("update");
        const reservations = await transaction.select({ startsAt: visit.startsAt, confirmedAt: visit.confirmedAt, holdUntil: visit.holdUntil })
          .from(visit).where(and(eq(visit.providerId, provider.id), inArray(visit.startsAt, starts), isNull(visit.releasedAt))).for("update");
        const now = new Date();
        const reserved = new Set(reservations.filter(visit => visit.confirmedAt || visit.holdUntil > now).map(visit => visit.startsAt.getTime()));
        const savedSlots = new Map(slots.map(slot => [slot.startsAt.getTime(), slot]));
        const openings: Date[] = [];
        const closings: Date[] = [];
        const additions: (typeof providerAvailability.$inferInsert)[] = [];
        for (const { startsAt, endsAt, available } of changes) {
          if (startsAt <= now) throw new Error("Elapsed slots can’t be changed.");
          if (reserved.has(startsAt.getTime())) throw new Error("Held or booked slots can’t be changed.");
          const slot = savedSlots.get(startsAt.getTime());
          if (slot) {
            if (slot.endsAt.getTime() !== endsAt.getTime()) throw new Error("That time overlaps an existing availability slot.");
            (available ? openings : closings).push(startsAt);
          } else {
            if (!isAvailabilityHour(startsAt, endsAt)) throw new Error("Choose a one-hour slot between 8 AM and 8 PM IST.");
            if (available) additions.push({ providerId: provider.id, startsAt, endsAt });
          }
        }
        if (openings.length) await transaction.update(providerAvailability).set({ status: "available" })
          .where(and(eq(providerAvailability.providerId, provider.id), inArray(providerAvailability.startsAt, openings)));
        if (closings.length) await transaction.update(providerAvailability).set({ status: "unavailable" })
          .where(and(eq(providerAvailability.providerId, provider.id), inArray(providerAvailability.startsAt, closings)));
        if (additions.length) await transaction.insert(providerAvailability).values(additions);
      });
    } catch (error) {
      const code = (error as { cause?: { code?: string } }).cause?.code;
      if (code === "23P01" || code === "23505") throw new Error("That time overlaps an existing availability slot.");
      if (code === "23503") throw new Error("Save your provider profile first.");
      throw error;
    }
  });

export const actOnRequest = createServerFn({ method: "POST" })
  .validator(z.object({ requestId: uuid, action: z.enum(["propose", "decline", "confirm", "reschedule", "cancel", "start", "complete", "end"]),
    slotStart: z.iso.datetime().optional(), reason: z.string().trim().max(400).optional(), code: z.string().regex(/^\d{6}$/).optional() }))
  .handler(async ({ data }) => changeRequest((await requireUser()).id, data));

export const getStartCode = createServerFn({ method: "POST" })
  .validator(z.object({ requestId: uuid }))
  .handler(async ({ data }) => issueStartCode(data.requestId, (await requireUser("customer")).id));

export const markInboxRead = createServerFn({ method: "POST" }).handler(async () => {
  const account = await requireUser();
  await db.update(notification).set({ readAt: sql`now()` }).where(and(eq(notification.recipientId, account.id), isNull(notification.readAt)));
});

export const suggestCategory = createServerFn({ method: "POST" })
  .validator(z.object({ name: text(80) }))
  .handler(async ({ data }) => {
    const account = await requireUser("provider");
    await db.transaction(async (transaction) => {
      const [profile] = await transaction.select({ id: serviceProvider.userId }).from(serviceProvider).where(eq(serviceProvider.userId, account.id));
      if (!profile) throw new Error("Save your provider profile first.");
      const [existing] = await transaction.select({ id: service.id }).from(service).where(sql`lower(${service.name}) = lower(${data.name})`);
      if (existing) throw new Error("This service is already in the catalog.");
      const [suggestion] = await transaction.insert(categorySuggestion).values({ providerId: account.id, name: data.name })
        .onConflictDoNothing().returning({ id: categorySuggestion.id });
      if (!suggestion) throw new Error("You already have a pending suggestion for this category.");
      await notifyAdmin(transaction, "A provider suggested a new service category.");
    });
  });

export const reviewCategory = createServerFn({ method: "POST" })
  .validator(z.object({ id: uuid, decision: z.enum(["approved", "rejected"]), reason: z.string().trim().max(400).optional() }))
  .handler(async ({ data }) => {
    const admin = await requireUser("admin");
    if (data.decision === "rejected" && !data.reason) throw new Error("Enter a reason for rejecting this suggestion.");
    await db.transaction(async (transaction) => {
      const [suggestion] = await transaction.update(categorySuggestion).set({ approval: data.decision, reviewedBy: admin.id,
        reviewedAt: new Date(), rejectionReason: data.decision === "rejected" ? data.reason : null })
        .where(and(eq(categorySuggestion.id, data.id), eq(categorySuggestion.approval, "pending"))).returning();
      if (!suggestion) throw new Error("This suggestion has already been reviewed.");
      if (data.decision === "approved") {
        await transaction.execute(sql`lock table ${service} in share row exclusive mode`);
        const [existing] = await transaction.select({ id: service.id }).from(service).where(sql`lower(${service.name}) = lower(${suggestion.name})`);
        const category = existing ?? (await transaction.insert(service).values({ name: suggestion.name }).returning({ id: service.id }))[0];
        const reviewed = { approval: "approved" as const, reviewedBy: admin.id, reviewedAt: suggestion.reviewedAt, rejectionReason: null };
        await transaction.insert(providerService).values({ providerId: suggestion.providerId, serviceId: category.id, ...reviewed })
          .onConflictDoUpdate({ target: [providerService.providerId, providerService.serviceId], set: reviewed,
            setWhere: ne(providerService.approval, "approved") });
        await notify(transaction, suggestion.providerId, `${suggestion.name} was approved and is listed in My services.`);
        return;
      }
      await notify(transaction, suggestion.providerId, `Your category suggestion for ${suggestion.name} was ${data.decision}.`);
    });
  });

export const setOfferingActive = createServerFn({ method: "POST" })
  .validator(z.object({ serviceId: uuid, active: z.boolean() }))
  .handler(async ({ data }) => {
    const provider = await requireUser("provider");
    await db.transaction(async (transaction) => {
      const [updated] = await transaction.update(providerService).set({ active: data.active })
        .where(and(eq(providerService.providerId, provider.id), eq(providerService.serviceId, data.serviceId),
          isNull(providerService.disabledByAdminAt), ne(providerService.approval, "rejected"), ne(providerService.active, data.active)))
        .returning({ approval: providerService.approval });
      if (data.active && updated?.approval === "pending") await notifyAdmin(transaction, "A service offering is ready for review.");
    });
  });
