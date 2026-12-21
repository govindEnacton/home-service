import { createServerRpc } from "./createServerRpc-cwhBdcVU.mjs";
import { _enum, array, boolean, email, number, object, string, uuid as uuid$1 } from "../_libs/zod.mjs";
import { datetime } from "../_libs/zod2.mjs";
import { adminProfile, categorySuggestion, changeRequest, createServerFn, customerProfile, db, getCookie, getRequestHeaders, getRequestUrl, issueStartCode, notification, notify, notifyAdmin, providerAvailability, providerService, providerServiceArea, providerSetupDraft, service, serviceFeedback, servicePackage, serviceProvider, serviceRequest, setCookie, setResponseHeader, slotBooking, user, visit } from "./ssr.mjs";
import { redirect } from "../_libs/@tanstack/react-router+[...].mjs";
import { and, asc, desc, eq, inArray, isNull, ne, sql } from "../_libs/drizzle-orm.mjs";
import { auth, emailCustomerAuth } from "./auth-BJwOL7LG.mjs";
import { coverage, formatProviderAddress, isAvailabilityHour, offeringSelection, phoneNumber, pilotPins, pinPattern, postalCode, serviceSlugPattern, setupAnswer, timeSlot } from "./provider-details-BS4_tQES.mjs";
import { bookingGroups, providerPages } from "./provider-pages-kvzs4PoZ.mjs";
import { findPackageSlots, listCustomerBookings, listIncomingOfferDeadlines, listProviderSlotOffers } from "./slot-booking.server-Dgs5yLGL.mjs";
// node_modules/.nitro/vite/services/ssr/assets/workspace.functions-C451L6VA.js
var text = (max) => string().trim().min(1).max(max);
var uuid = uuid$1();
async function requireUser(role, destination) {
	const session = await auth.api.getSession({ headers: getRequestHeaders() });
	if (!session && destination) throw redirect({
		to: "/provider/login",
		search: {
			next: destination.page,
			status: destination.status
		},
		hash: destination.hash,
		replace: true
	});
	if (!session) throw redirect({ to: role === "provider" ? "/provider/login" : "/login" });
	if (role && session.user.role !== role) throw new Response("Forbidden", { status: 403 });
	if (session.user.role === "admin") {
		const [profile] = await db.select({ userId: adminProfile.userId }).from(adminProfile).where(eq(adminProfile.userId, session.user.id));
		if (!profile) throw new Response("Forbidden", { status: 403 });
	}
	return session.user;
}
function discoverableOfferings(database, serviceId, postal, providerId) {
	return database.select({
		providerId: serviceProvider.userId,
		name: user.name,
		nextSlot: sql`(select to_json(min(a.starts_at)) #>> '{}' from provider_availability a
      where a.provider_id = ${serviceProvider.userId} and a.starts_at > now() and a.status = 'available'
      and not exists (select 1 from visit v where v.provider_id = a.provider_id and v.starts_at = a.starts_at
        and v.released_at is null and (v.confirmed_at is not null or v.hold_until > now())))`
	}).from(providerService).innerJoin(serviceProvider, eq(serviceProvider.userId, providerService.providerId)).innerJoin(providerServiceArea, eq(providerServiceArea.providerId, serviceProvider.userId)).innerJoin(user, eq(user.id, serviceProvider.userId)).where(and(eq(providerService.active, true), eq(providerService.approval, "approved"), eq(serviceProvider.approval, "approved"), eq(providerService.serviceId, serviceId), eq(providerServiceArea.postalCode, postal), providerId ? eq(serviceProvider.userId, providerId) : void 0));
}
var storefrontPinCookie = "home-service-pin";
var indianPin = string().trim().regex(pinPattern, "Enter a six-digit PIN code.");
async function storefrontLocation() {
	setResponseHeader("Cache-Control", "private, no-store");
	const account = (await auth.api.getSession({ headers: getRequestHeaders() }))?.user;
	const [profile] = account?.role === "customer" ? await db.select({ pin: customerProfile.postalCode }).from(customerProfile).where(eq(customerProfile.userId, account.id)) : [];
	const guestPin = indianPin.safeParse(getCookie(storefrontPinCookie)).data;
	const pin = indianPin.safeParse(profile?.pin).data ?? guestPin;
	return {
		role: account?.role,
		pin,
		guestPinToSave: account?.role === "customer" && !profile?.pin ? guestPin : void 0
	};
}
function storefrontPackages() {
	return db.select({
		slug: servicePackage.slug,
		name: servicePackage.name,
		description: servicePackage.description,
		serviceId: servicePackage.serviceId,
		minutes: servicePackage.minutes,
		testAmount: servicePackage.testAmount,
		category: service.name
	}).from(servicePackage).innerJoin(service, eq(service.id, servicePackage.serviceId));
}
var getStorefront_createServerFn_handler = createServerRpc({
	id: "9985811af1119aa7bfb179bb0fb26cb89d27acb10855fd4473aafb95bc190e69",
	name: "getStorefront",
	filename: "src/workspace.functions.ts"
}, (opts) => getStorefront.__executeServer(opts));
var getStorefront = createServerFn({ method: "GET" }).handler(getStorefront_createServerFn_handler, storefrontLocation);
var getStorefrontCatalog_createServerFn_handler = createServerRpc({
	id: "8b3c5c2f15d0054ee1b104fbf6a80fc5b392e1a8f781fe4f6207fb8337b4a133",
	name: "getStorefrontCatalog",
	filename: "src/workspace.functions.ts"
}, (opts) => getStorefrontCatalog.__executeServer(opts));
var getStorefrontCatalog = createServerFn({ method: "GET" }).handler(getStorefrontCatalog_createServerFn_handler, async () => {
	const [location, packages] = await Promise.all([storefrontLocation(), storefrontPackages().orderBy(asc(servicePackage.name))]);
	return {
		...location,
		packages
	};
});
var getStorefrontService_createServerFn_handler = createServerRpc({
	id: "ffe6b2b8dbbcdcb1e69fdaef6521a609227504a3dcad8b2f4692012904929df1",
	name: "getStorefrontService",
	filename: "src/workspace.functions.ts"
}, (opts) => getStorefrontService.__executeServer(opts));
var getStorefrontService = createServerFn({ method: "GET" }).validator(object({ slug: string().max(80).regex(serviceSlugPattern) })).handler(getStorefrontService_createServerFn_handler, async ({ data }) => {
	const [location, packages] = await Promise.all([storefrontLocation(), storefrontPackages().where(eq(servicePackage.slug, data.slug))]);
	const [entry] = packages;
	let availability = entry?.testAmount ? "no-pin" : "not-open";
	if (entry?.testAmount && location.pin) {
		if (!pilotPins.includes(location.pin)) availability = "outside-pilot";
		else try {
			availability = (await findPackageSlots(entry, location.pin, 1)).length ? "available" : "no-times";
		} catch {
			availability = "check-failed";
		}
	}
	return {
		...location,
		entry,
		availability
	};
});
var getPackageBookingOptions_createServerFn_handler = createServerRpc({
	id: "ef7e2175902c8fb907b6b4a228f364e2981e7c82a7ddbc7aeb0f44cf0a5ea06f",
	name: "getPackageBookingOptions",
	filename: "src/workspace.functions.ts"
}, (opts) => getPackageBookingOptions.__executeServer(opts));
var getPackageBookingOptions = createServerFn({ method: "GET" }).validator(object({
	slug: string().max(80).regex(serviceSlugPattern),
	pin: indianPin.optional()
})).handler(getPackageBookingOptions_createServerFn_handler, async ({ data }) => {
	const [location, [entry]] = await Promise.all([storefrontLocation(), storefrontPackages().where(eq(servicePackage.slug, data.slug))]);
	const pin = data.pin ?? location.pin;
	const slots = entry?.testAmount && pin ? await findPackageSlots(entry, pin) : [];
	return {
		...location,
		pin,
		entry,
		slots
	};
});
var saveStorefrontPin_createServerFn_handler = createServerRpc({
	id: "9ded2cad8a7d90f05362df378dc43bf620c91f8277b5f54292f4dedc8f4869e9",
	name: "saveStorefrontPin",
	filename: "src/workspace.functions.ts"
}, (opts) => saveStorefrontPin.__executeServer(opts));
var saveStorefrontPin = createServerFn({ method: "POST" }).validator(object({
	pin: indianPin,
	useGuestDefault: boolean().optional()
})).handler(saveStorefrontPin_createServerFn_handler, async ({ data }) => {
	const account = (await auth.api.getSession({ headers: getRequestHeaders() }))?.user;
	if (data.useGuestDefault && (account?.role !== "customer" || getCookie(storefrontPinCookie) !== data.pin)) return;
	if (account?.role === "customer") await db.insert(customerProfile).values({
		userId: account.id,
		postalCode: data.pin
	}).onConflictDoUpdate({
		target: customerProfile.userId,
		set: { postalCode: data.pin },
		setWhere: data.useGuestDefault ? isNull(customerProfile.postalCode) : void 0
	});
	if (!data.useGuestDefault) setCookie(storefrontPinCookie, data.pin, {
		path: "/",
		sameSite: "lax",
		httpOnly: true,
		secure: getRequestUrl().protocol === "https:",
		maxAge: 15552e3
	});
});
function requestsFor(accountId, isProvider) {
	const contactVisible = sql`(${serviceRequest.status} in ('accepted', 'in_progress', 'completed', 'ended_early')
    or (${serviceRequest.status} = 'cancelled' and ${serviceRequest.respondedAt} is not null))`;
	return db.select({
		id: serviceRequest.id,
		serviceId: serviceRequest.serviceId,
		description: serviceRequest.description,
		status: serviceRequest.status,
		postalCode: serviceRequest.postalCode,
		serviceName: service.name,
		respondedAt: serviceRequest.respondedAt,
		deadline: serviceRequest.responseDeadline,
		reason: serviceRequest.closeReason,
		otherName: isProvider ? sql`case when ${contactVisible} then ${user.name} end` : user.name,
		otherPhone: sql`case when ${contactVisible} then ${user.phone} end`,
		address: isProvider ? sql`case when ${contactVisible} then ${serviceRequest.address} end` : serviceRequest.address,
		visit: {
			id: visit.id,
			startsAt: visit.startsAt,
			endsAt: visit.endsAt,
			holdUntil: visit.holdUntil,
			confirmedAt: visit.confirmedAt
		}
	}).from(serviceRequest).innerJoin(service, eq(service.id, serviceRequest.serviceId)).innerJoin(user, eq(user.id, isProvider ? serviceRequest.customerId : serviceRequest.providerId)).leftJoin(visit, and(eq(visit.requestId, serviceRequest.id), isNull(visit.releasedAt))).where(and(eq(isProvider ? serviceRequest.providerId : serviceRequest.customerId, accountId), sql`not exists (select 1 from slot_booking b where b.request_id = ${serviceRequest.id})`)).orderBy(desc(serviceRequest.createdAt));
}
function readInbox(accountId) {
	return db.select({
		id: notification.id,
		message: notification.message,
		requestId: notification.requestId,
		readAt: notification.readAt,
		createdAt: notification.createdAt,
		bookingId: slotBooking.id
	}).from(notification).leftJoin(slotBooking, and(eq(slotBooking.requestId, notification.requestId), eq(slotBooking.customerId, accountId))).where(eq(notification.recipientId, accountId)).orderBy(desc(sql`${notification.readAt} is null`), desc(notification.createdAt)).limit(30);
}
var readCustomerProfile = (id) => db.select({
	address: customerProfile.address,
	postalCode: customerProfile.postalCode
}).from(customerProfile).where(eq(customerProfile.userId, id));
async function requireCustomerPage(destination) {
	setResponseHeader("Cache-Control", "private, no-store");
	const account = (await auth.api.getSession({ headers: getRequestHeaders() }))?.user;
	if (!account) throw redirect({
		to: "/login",
		search: { next: destination }
	});
	if (account.role !== "customer") throw redirect({ to: "/dashboard" });
	return account;
}
var getCustomerBookings_createServerFn_handler = createServerRpc({
	id: "fd0d39e30069d0ccdba7de67a42de6d047311af1ce359c6639be7eb599aa472d",
	name: "getCustomerBookings",
	filename: "src/workspace.functions.ts"
}, (opts) => getCustomerBookings.__executeServer(opts));
var getCustomerBookings = createServerFn({ method: "GET" }).validator(object({
	status: _enum(bookingGroups),
	page: number().int().min(1).max(1e6)
})).handler(getCustomerBookings_createServerFn_handler, async ({ data }) => {
	const account = await requireCustomerPage("bookings");
	const [bookings, inbox] = await Promise.all([listCustomerBookings(account.id, data.status, data.page), readInbox(account.id)]);
	return {
		...bookings,
		inbox
	};
});
var getCustomerProfile_createServerFn_handler = createServerRpc({
	id: "50c7fc90de865ad47be61087f63049a90ceba3fcfe5e3a304c2e78c0062f550c",
	name: "getCustomerProfile",
	filename: "src/workspace.functions.ts"
}, (opts) => getCustomerProfile.__executeServer(opts));
var getCustomerProfile = createServerFn({ method: "GET" }).handler(getCustomerProfile_createServerFn_handler, async () => {
	const account = await requireCustomerPage("profile");
	const [[profile], inbox] = await Promise.all([readCustomerProfile(account.id), readInbox(account.id)]);
	return {
		profile,
		inbox,
		name: account.name,
		phone: account.phone
	};
});
var getWorkspace_createServerFn_handler = createServerRpc({
	id: "cdb7ac2afb234ddc6bfc7241e186ab3c1423ceecf48858b490cc9b30486947b1",
	name: "getWorkspace",
	filename: "src/workspace.functions.ts"
}, (opts) => getWorkspace.__executeServer(opts));
var getWorkspace = createServerFn({ method: "GET" }).validator(object({
	serviceId: uuid.optional(),
	postalCode: postalCode.optional(),
	providerPage: _enum(providerPages).optional(),
	hash: string().optional(),
	status: _enum(bookingGroups).optional()
})).handler(getWorkspace_createServerFn_handler, async ({ data }) => {
	const account = await requireUser(void 0, data.providerPage ? {
		page: data.providerPage,
		hash: data.hash,
		status: data.status
	} : void 0);
	if (data.providerPage && account.role !== "provider") throw redirect({
		to: "/dashboard",
		replace: true
	});
	const viewer = {
		name: account.name,
		phone: account.phone
	};
	const inbox = await readInbox(account.id);
	if (account.role === "admin") {
		const [profiles, offerings, suggestions] = await Promise.all([
			db.select({
				providerId: user.id,
				name: user.name,
				address: serviceProvider.address,
				phone: user.phone
			}).from(serviceProvider).innerJoin(user, eq(user.id, serviceProvider.userId)).where(eq(serviceProvider.approval, "pending")).orderBy(asc(user.name)),
			db.select({
				providerId: user.id,
				name: user.name,
				serviceId: service.id,
				serviceName: service.name
			}).from(providerService).innerJoin(user, eq(user.id, providerService.providerId)).innerJoin(service, eq(service.id, providerService.serviceId)).where(and(eq(providerService.approval, "pending"), eq(providerService.active, true))).orderBy(asc(user.name), asc(service.name)),
			db.select({
				id: categorySuggestion.id,
				name: categorySuggestion.name,
				providerName: user.name
			}).from(categorySuggestion).innerJoin(user, eq(user.id, categorySuggestion.providerId)).where(eq(categorySuggestion.approval, "pending")).orderBy(asc(categorySuggestion.name))
		]);
		return {
			role: "admin",
			viewer,
			profiles,
			offerings,
			suggestions,
			inbox
		};
	}
	const catalog = await db.select().from(service).orderBy(asc(service.name));
	if (account.role === "provider") {
		const [profiles, areas, offerings, requests, slots, suggestions, feedback, slotOffers, incomingOffers] = await Promise.all([
			db.select({
				address: serviceProvider.address,
				approval: serviceProvider.approval,
				reason: serviceProvider.rejectionReason
			}).from(serviceProvider).where(eq(serviceProvider.userId, account.id)),
			db.select({ postalCode: providerServiceArea.postalCode }).from(providerServiceArea).where(eq(providerServiceArea.providerId, account.id)).orderBy(asc(providerServiceArea.postalCode)),
			db.select({
				id: service.id,
				name: service.name,
				active: providerService.active,
				approval: providerService.approval,
				reason: providerService.rejectionReason
			}).from(providerService).innerJoin(service, eq(service.id, providerService.serviceId)).where(eq(providerService.providerId, account.id)).orderBy(asc(service.name)),
			requestsFor(account.id, true),
			db.select({
				startsAt: providerAvailability.startsAt,
				endsAt: providerAvailability.endsAt,
				status: providerAvailability.status,
				reserved: sql`exists (
          select 1 from visit v where v.provider_id = ${providerAvailability}.${sql.identifier("provider_id")}
          and v.starts_at = ${providerAvailability}.${sql.identifier("starts_at")}
          and v.released_at is null and (v.confirmed_at is not null or v.hold_until > now()))`
			}).from(providerAvailability).where(eq(providerAvailability.providerId, account.id)).orderBy(asc(providerAvailability.startsAt)),
			db.select({
				id: categorySuggestion.id,
				name: categorySuggestion.name,
				approval: categorySuggestion.approval,
				reason: categorySuggestion.rejectionReason
			}).from(categorySuggestion).where(eq(categorySuggestion.providerId, account.id)).orderBy(asc(categorySuggestion.name)),
			data.providerPage === "feedback" ? db.select({
				requestId: serviceFeedback.requestId,
				serviceName: sql`coalesce(${servicePackage.name}, ${service.name})`,
				customerName: user.name,
				rating: serviceFeedback.rating,
				comment: serviceFeedback.comment,
				createdAt: serviceFeedback.createdAt
			}).from(serviceFeedback).innerJoin(serviceRequest, eq(serviceFeedback.requestId, serviceRequest.id)).innerJoin(service, eq(serviceRequest.serviceId, service.id)).innerJoin(user, eq(serviceFeedback.customerId, user.id)).leftJoin(slotBooking, eq(slotBooking.requestId, serviceRequest.id)).leftJoin(servicePackage, eq(servicePackage.slug, slotBooking.packageSlug)).where(eq(serviceRequest.providerId, account.id)).orderBy(desc(serviceFeedback.createdAt)) : [],
			data.providerPage === "incoming-requests" || data.providerPage === "bookings" || data.providerPage === "overview" || data.providerPage === "availability" ? listProviderSlotOffers(account.id) : [],
			listIncomingOfferDeadlines(account.id)
		]);
		const [draft] = profiles.length ? [] : await db.select().from(providerSetupDraft).where(eq(providerSetupDraft.userId, account.id));
		return {
			role: "provider",
			canChangeEmail: emailCustomerAuth,
			draft: draft ?? null,
			viewer: {
				...viewer,
				id: account.id,
				email: account.email
			},
			profile: profiles[0],
			areas: areas.map((area) => area.postalCode),
			offerings,
			requests,
			slots,
			suggestions,
			feedback,
			slotOffers,
			incomingOffers,
			catalog,
			inbox
		};
	}
	const [profiles, requests, matches] = await Promise.all([
		readCustomerProfile(account.id),
		requestsFor(account.id, false),
		data.serviceId && data.postalCode ? discoverableOfferings(db, data.serviceId, data.postalCode).orderBy(asc(user.name)) : []
	]);
	return {
		role: "customer",
		viewer,
		profile: profiles[0],
		requests,
		matches,
		catalog,
		inbox
	};
});
var saveProfile_createServerFn_handler = createServerRpc({
	id: "68f1e4838a9e75bb7ffb942c17ad1526d2bee0e0584f4d27185b7e5c82d2f9e7",
	name: "saveProfile",
	filename: "src/workspace.functions.ts"
}, (opts) => saveProfile.__executeServer(opts));
var saveProfile = createServerFn({ method: "POST" }).validator(object({
	address: text(400),
	phone: phoneNumber.optional(),
	name: text(100).optional(),
	postalCode: postalCode.nullable().optional(),
	postalCodes: array(postalCode).max(25).default([])
})).handler(saveProfile_createServerFn_handler, async ({ data }) => {
	const account = await requireUser();
	if (account.role === "admin") throw new Response("Forbidden", { status: 403 });
	if (account.role === "customer" && !data.phone) throw new Error("Enter a phone number.");
	if (account.role === "provider" && data.postalCodes.length === 0) throw new Error("Enter at least one postal code you serve.");
	await db.transaction(async (transaction) => {
		if (data.phone !== void 0 || account.role === "customer" && data.name !== void 0) await transaction.update(user).set({
			phone: data.phone,
			name: account.role === "customer" ? data.name : void 0
		}).where(eq(user.id, account.id));
		if (account.role === "customer") {
			const location = {
				address: data.address,
				postalCode: data.postalCode
			};
			await transaction.insert(customerProfile).values({
				userId: account.id,
				...location
			}).onConflictDoUpdate({
				target: customerProfile.userId,
				set: location
			});
			return;
		}
		const [previous] = await transaction.select({ approval: serviceProvider.approval }).from(serviceProvider).where(eq(serviceProvider.userId, account.id)).for("update");
		if (!previous) throw new Error("Complete provider setup before editing your profile.");
		await transaction.update(serviceProvider).set({
			address: data.address,
			approval: previous.approval === "rejected" ? "pending" : previous.approval,
			rejectionReason: null
		}).where(eq(serviceProvider.userId, account.id));
		await transaction.delete(providerServiceArea).where(eq(providerServiceArea.providerId, account.id));
		await transaction.insert(providerServiceArea).values([...new Set(data.postalCodes)].map((code) => ({
			providerId: account.id,
			postalCode: code
		})));
		if (previous.approval === "rejected") await notifyAdmin(transaction, "A provider profile is ready for review.");
	});
});
var changeProviderPhone_createServerFn_handler = createServerRpc({
	id: "8e979075c8827caf562cb14fd687c0670b2c17acfefeec6c85ab3074f69bf836",
	name: "changeProviderPhone",
	filename: "src/workspace.functions.ts"
}, (opts) => changeProviderPhone.__executeServer(opts));
var changeProviderPhone = createServerFn({ method: "POST" }).validator(object({ phone: phoneNumber })).handler(changeProviderPhone_createServerFn_handler, async ({ data }) => {
	const provider = await requireUser("provider");
	await db.update(user).set({ phone: data.phone }).where(eq(user.id, provider.id));
});
var requestProviderEmailChange_createServerFn_handler = createServerRpc({
	id: "f4a75ff291d2d6c771264145287c5da1f471e3a77ba3aad1b516a3edc86e9973",
	name: "requestProviderEmailChange",
	filename: "src/workspace.functions.ts"
}, (opts) => requestProviderEmailChange.__executeServer(opts));
var requestProviderEmailChange = createServerFn({ method: "POST" }).validator(object({
	email: string().trim().toLowerCase().pipe(email()),
	password: string().min(1)
})).handler(requestProviderEmailChange_createServerFn_handler, async ({ data }) => {
	await requireUser("provider");
	if (!emailCustomerAuth) throw new Error("Email delivery is temporarily unavailable.");
	const headers = getRequestHeaders();
	await auth.api.verifyPassword({
		headers,
		body: { password: data.password }
	});
	await auth.api.changeEmail({
		headers,
		body: {
			newEmail: data.email,
			callbackURL: "/provider/profile"
		}
	});
});
var setupRevision = number().int().nonnegative();
var staleDraft = "Your setup changed in another session. Reload this page to continue with the latest details.";
var saveSetupAnswer_createServerFn_handler = createServerRpc({
	id: "32963513926d840b0f1b58536ae17998b445d240db503d6c9e49a0ca49f315fd",
	name: "saveSetupAnswer",
	filename: "src/workspace.functions.ts"
}, (opts) => saveSetupAnswer.__executeServer(opts));
var saveSetupAnswer = createServerFn({ method: "POST" }).validator(object({
	revision: setupRevision,
	answer: setupAnswer
})).handler(saveSetupAnswer_createServerFn_handler, async ({ data: { revision, answer } }) => {
	const account = await requireUser("provider");
	const { field, ...value } = answer;
	const changes = {
		..."offerings" in value ? value.offerings : value,
		revision: revision + 1
	};
	return db.transaction(async (transaction) => {
		await transaction.select({ id: user.id }).from(user).where(eq(user.id, account.id)).for("update");
		const [profile] = await transaction.select({ id: serviceProvider.userId }).from(serviceProvider).where(eq(serviceProvider.userId, account.id));
		if (profile) throw new Error("Setup is already complete. Reload to open your dashboard.");
		if (field === "services" && answer.offerings.suggestion) {
			const [existing] = await transaction.select({ id: service.id }).from(service).where(sql`lower(${service.name}) = lower(${answer.offerings.suggestion})`);
			if (existing) throw new Error("This category is already available. Select it above.");
		}
		const saved = revision === 0 ? await transaction.insert(providerSetupDraft).values({
			userId: account.id,
			...changes
		}).onConflictDoNothing().returning({ revision: providerSetupDraft.revision }) : await transaction.update(providerSetupDraft).set(changes).where(and(eq(providerSetupDraft.userId, account.id), eq(providerSetupDraft.revision, revision))).returning({ revision: providerSetupDraft.revision });
		if (!saved.length) throw new Error(staleDraft);
		return saved[0].revision;
	});
});
var completeProviderSetup_createServerFn_handler = createServerRpc({
	id: "f07ccc2f5225b7e8d48b389c2c73f0a13c2a02e816c531b92fc3aa67842efd9e",
	name: "completeProviderSetup",
	filename: "src/workspace.functions.ts"
}, (opts) => completeProviderSetup.__executeServer(opts));
var completeProviderSetup = createServerFn({ method: "POST" }).validator(object({ revision: setupRevision })).handler(completeProviderSetup_createServerFn_handler, async ({ data: { revision } }) => {
	const account = await requireUser("provider");
	await db.transaction(async (transaction) => {
		await transaction.select({ id: user.id }).from(user).where(eq(user.id, account.id)).for("update");
		const [existing] = await transaction.select({ id: serviceProvider.userId }).from(serviceProvider).where(eq(serviceProvider.userId, account.id));
		if (existing) return;
		const [draft] = await transaction.select().from(providerSetupDraft).where(eq(providerSetupDraft.userId, account.id));
		if (!draft || draft.revision !== revision) throw new Error(staleDraft);
		const data = coverage.extend({
			phone: phoneNumber,
			offerings: offeringSelection
		}).parse({
			...draft,
			offerings: {
				serviceIds: draft.serviceIds,
				suggestion: draft.suggestion
			}
		});
		await transaction.insert(serviceProvider).values({
			userId: account.id,
			address: formatProviderAddress({
				...draft,
				address: data.address
			})
		});
		await transaction.update(user).set({ phone: data.phone }).where(eq(user.id, account.id));
		await transaction.insert(providerServiceArea).values([...new Set(data.postalCodes)].map((code) => ({
			providerId: account.id,
			postalCode: code
		})));
		if (data.offerings.serviceIds.length) await transaction.insert(providerService).values([...new Set(data.offerings.serviceIds)].map((serviceId) => ({
			providerId: account.id,
			serviceId
		})));
		if (data.offerings.suggestion) {
			const name = data.offerings.suggestion;
			const [existing] = await transaction.select({ id: service.id }).from(service).where(sql`lower(${service.name}) = lower(${name})`);
			if (existing) throw new Error("This category is already available. Choose it in the Services step.");
			await transaction.insert(categorySuggestion).values({
				providerId: account.id,
				name
			});
		}
		await transaction.delete(providerSetupDraft).where(eq(providerSetupDraft.userId, account.id));
		await notifyAdmin(transaction, "A provider has submitted their details for review.");
	});
});
var submitOffering_createServerFn_handler = createServerRpc({
	id: "8de723c6eb482b443003501371ef13fd50ec3604c1ee8937dc2e15373f20e7cf",
	name: "submitOffering",
	filename: "src/workspace.functions.ts"
}, (opts) => submitOffering.__executeServer(opts));
var submitOffering = createServerFn({ method: "POST" }).validator(object({ serviceId: uuid })).handler(submitOffering_createServerFn_handler, async ({ data }) => {
	const account = await requireUser("provider");
	const [profile] = await db.select({ id: serviceProvider.userId }).from(serviceProvider).where(eq(serviceProvider.userId, account.id));
	if (!profile) throw new Error("Save your profile before adding offerings.");
	await db.transaction(async (transaction) => {
		const [submitted] = await transaction.insert(providerService).values({
			providerId: account.id,
			serviceId: data.serviceId
		}).onConflictDoUpdate({
			target: [providerService.providerId, providerService.serviceId],
			set: {
				active: true,
				approval: "pending",
				reviewedBy: null,
				reviewedAt: null,
				rejectionReason: null
			},
			setWhere: eq(providerService.approval, "rejected")
		}).returning({ id: providerService.serviceId });
		if (submitted) await notifyAdmin(transaction, "A service offering is ready for review.");
	});
});
var reviewProvider_createServerFn_handler = createServerRpc({
	id: "903f32c786c90cd0ecdb84f40f28488c55bcbb7a12a182b890b3e02be8bf03c8",
	name: "reviewProvider",
	filename: "src/workspace.functions.ts"
}, (opts) => reviewProvider.__executeServer(opts));
var reviewProvider = createServerFn({ method: "POST" }).validator(object({
	providerId: uuid,
	serviceId: uuid.optional(),
	decision: _enum(["approved", "rejected"]),
	reason: string().trim().max(400).optional()
})).handler(reviewProvider_createServerFn_handler, async ({ data }) => {
	const admin = await requireUser("admin");
	if (data.decision === "rejected" && !data.reason) throw new Error("Enter a reason for rejecting this item.");
	const values = {
		approval: data.decision,
		reviewedBy: admin.id,
		reviewedAt: /* @__PURE__ */ new Date(),
		rejectionReason: data.decision === "rejected" ? data.reason : null
	};
	await db.transaction(async (transaction) => {
		if (!(data.serviceId ? await transaction.update(providerService).set(values).where(and(eq(providerService.providerId, data.providerId), eq(providerService.serviceId, data.serviceId), eq(providerService.approval, "pending"), eq(providerService.active, true))).returning({ id: providerService.providerId }) : await transaction.update(serviceProvider).set(values).where(and(eq(serviceProvider.userId, data.providerId), eq(serviceProvider.approval, "pending"))).returning({ id: serviceProvider.userId })).length) throw new Error("This item is no longer awaiting review.");
		await notify(transaction, data.providerId, `Your ${data.serviceId ? "service offering" : "provider profile"} was ${data.decision}.`);
	});
});
var submitRequest_createServerFn_handler = createServerRpc({
	id: "c643cb51f95b4997fb9c7e970d0e4354cf645134f7846ce24c6d9dad42b0b75f",
	name: "submitRequest",
	filename: "src/workspace.functions.ts"
}, (opts) => submitRequest.__executeServer(opts));
var submitRequest = createServerFn({ method: "POST" }).validator(object({
	requestId: uuid,
	serviceId: uuid,
	providerId: uuid,
	postalCode,
	address: text(400),
	description: text(1e3),
	name: text(100),
	phone: phoneNumber,
	saveDefault: boolean()
})).handler(submitRequest_createServerFn_handler, async ({ data }) => {
	const customer = await requireUser("customer");
	const { requestId, name, phone, saveDefault, ...job } = data;
	return db.transaction(async (transaction) => {
		await transaction.select({ id: user.id }).from(user).where(eq(user.id, customer.id)).for("update");
		const [existing] = await transaction.select({ id: serviceRequest.id }).from(serviceRequest).where(and(eq(serviceRequest.id, requestId), eq(serviceRequest.customerId, customer.id)));
		if (existing) return existing;
		const [offering] = await discoverableOfferings(transaction, job.serviceId, job.postalCode, job.providerId).for("share", { of: [
			providerService,
			serviceProvider,
			providerServiceArea
		] });
		if (!offering) throw new Error("This provider is no longer available for that service and postal code.");
		await transaction.update(user).set({
			name,
			phone
		}).where(eq(user.id, customer.id));
		const location = {
			address: job.address,
			postalCode: job.postalCode
		};
		const profile = transaction.insert(customerProfile).values({
			userId: customer.id,
			...location
		});
		if (saveDefault) await profile.onConflictDoUpdate({
			target: customerProfile.userId,
			set: location
		});
		else await profile.onConflictDoUpdate({
			target: customerProfile.userId,
			set: { address: job.address },
			setWhere: isNull(customerProfile.address)
		});
		const [request] = await transaction.insert(serviceRequest).values({
			...job,
			id: requestId,
			customerId: customer.id,
			responseDeadline: sql`now() + interval '24 hours'`
		}).onConflictDoNothing({ target: serviceRequest.id }).returning({ id: serviceRequest.id });
		if (!request) throw new Error("Couldn’t send this request. Close the form and try again.");
		await notify(transaction, job.providerId, "You received a new service request.", request.id);
		return request;
	});
});
var saveAvailability_createServerFn_handler = createServerRpc({
	id: "53efbd25da7f8f065ed9995c7e32a686701f88042fc243858f823074fdcf4085",
	name: "saveAvailability",
	filename: "src/workspace.functions.ts"
}, (opts) => saveAvailability.__executeServer(opts));
var saveAvailability = createServerFn({ method: "POST" }).validator(array(timeSlot.safeExtend({ available: boolean() })).min(1).max(1500).refine((changes) => new Set(changes.map((change) => Date.parse(change.startsAt))).size === changes.length, "Select each time slot only once.")).handler(saveAvailability_createServerFn_handler, async ({ data }) => {
	const provider = await requireUser("provider");
	const changes = data.map(({ startsAt, endsAt, available }) => ({
		startsAt: new Date(startsAt),
		endsAt: new Date(endsAt),
		available
	}));
	const starts = changes.map((change) => change.startsAt);
	try {
		await db.transaction(async (transaction) => {
			const [profile] = await transaction.select({ id: serviceProvider.userId }).from(serviceProvider).where(eq(serviceProvider.userId, provider.id)).for("no key update");
			if (!profile) throw new Error("Save your provider profile first.");
			const slots = await transaction.select().from(providerAvailability).where(and(eq(providerAvailability.providerId, provider.id), inArray(providerAvailability.startsAt, starts))).for("update");
			const reservations = await transaction.select({
				startsAt: visit.startsAt,
				confirmedAt: visit.confirmedAt,
				holdUntil: visit.holdUntil
			}).from(visit).where(and(eq(visit.providerId, provider.id), inArray(visit.startsAt, starts), isNull(visit.releasedAt))).for("update");
			const now = /* @__PURE__ */ new Date();
			const reserved = new Set(reservations.filter((visit) => visit.confirmedAt || visit.holdUntil > now).map((visit) => visit.startsAt.getTime()));
			const savedSlots = new Map(slots.map((slot) => [slot.startsAt.getTime(), slot]));
			const openings = [];
			const closings = [];
			const additions = [];
			for (const { startsAt, endsAt, available } of changes) {
				if (startsAt <= now) throw new Error("Elapsed slots can’t be changed.");
				if (reserved.has(startsAt.getTime())) throw new Error("Held or booked slots can’t be changed.");
				const slot = savedSlots.get(startsAt.getTime());
				if (slot) {
					if (slot.endsAt.getTime() !== endsAt.getTime()) throw new Error("That time overlaps an existing availability slot.");
					(available ? openings : closings).push(startsAt);
				} else {
					if (!isAvailabilityHour(startsAt, endsAt)) throw new Error("Choose a one-hour slot between 8 AM and 8 PM IST.");
					if (available) additions.push({
						providerId: provider.id,
						startsAt,
						endsAt
					});
				}
			}
			if (openings.length) await transaction.update(providerAvailability).set({ status: "available" }).where(and(eq(providerAvailability.providerId, provider.id), inArray(providerAvailability.startsAt, openings)));
			if (closings.length) await transaction.update(providerAvailability).set({ status: "unavailable" }).where(and(eq(providerAvailability.providerId, provider.id), inArray(providerAvailability.startsAt, closings)));
			if (additions.length) await transaction.insert(providerAvailability).values(additions);
		});
	} catch (error) {
		const code = error.cause?.code;
		if (code === "23P01" || code === "23505") throw new Error("That time overlaps an existing availability slot.");
		if (code === "23503") throw new Error("Save your provider profile first.");
		throw error;
	}
});
var actOnRequest_createServerFn_handler = createServerRpc({
	id: "339e91b2b8130115f5cdfdbd5c0e8fbaff13d900c83a9c22dc311528c7e0c1a0",
	name: "actOnRequest",
	filename: "src/workspace.functions.ts"
}, (opts) => actOnRequest.__executeServer(opts));
var actOnRequest = createServerFn({ method: "POST" }).validator(object({
	requestId: uuid,
	action: _enum([
		"propose",
		"decline",
		"confirm",
		"reschedule",
		"cancel",
		"start",
		"complete",
		"end"
	]),
	slotStart: datetime().optional(),
	reason: string().trim().max(400).optional(),
	code: string().regex(/^\d{6}$/).optional()
})).handler(actOnRequest_createServerFn_handler, async ({ data }) => changeRequest((await requireUser()).id, data));
var getStartCode_createServerFn_handler = createServerRpc({
	id: "0b4d5cea4a7a570dfc1dcd12f97c330962f3df1dbfee01ef3b3ca982d629589f",
	name: "getStartCode",
	filename: "src/workspace.functions.ts"
}, (opts) => getStartCode.__executeServer(opts));
var getStartCode = createServerFn({ method: "POST" }).validator(object({ requestId: uuid })).handler(getStartCode_createServerFn_handler, async ({ data }) => issueStartCode(data.requestId, (await requireUser("customer")).id));
var markInboxRead_createServerFn_handler = createServerRpc({
	id: "0779e16ba0af3a7576b9945d84e600e6d9d04a283311c88bf76e753098069efe",
	name: "markInboxRead",
	filename: "src/workspace.functions.ts"
}, (opts) => markInboxRead.__executeServer(opts));
var markInboxRead = createServerFn({ method: "POST" }).handler(markInboxRead_createServerFn_handler, async () => {
	const account = await requireUser();
	await db.update(notification).set({ readAt: sql`now()` }).where(and(eq(notification.recipientId, account.id), isNull(notification.readAt)));
});
var suggestCategory_createServerFn_handler = createServerRpc({
	id: "13533543597a1f06957cc1e6c5f070baffff9ff47ea9ab25ef06b21d6c27dbc9",
	name: "suggestCategory",
	filename: "src/workspace.functions.ts"
}, (opts) => suggestCategory.__executeServer(opts));
var suggestCategory = createServerFn({ method: "POST" }).validator(object({ name: text(80) })).handler(suggestCategory_createServerFn_handler, async ({ data }) => {
	const account = await requireUser("provider");
	await db.transaction(async (transaction) => {
		const [profile] = await transaction.select({ id: serviceProvider.userId }).from(serviceProvider).where(eq(serviceProvider.userId, account.id));
		if (!profile) throw new Error("Save your provider profile first.");
		const [existing] = await transaction.select({ id: service.id }).from(service).where(sql`lower(${service.name}) = lower(${data.name})`);
		if (existing) throw new Error("This service is already in the catalog.");
		const [suggestion] = await transaction.insert(categorySuggestion).values({
			providerId: account.id,
			name: data.name
		}).onConflictDoNothing().returning({ id: categorySuggestion.id });
		if (!suggestion) throw new Error("You already have a pending suggestion for this category.");
		await notifyAdmin(transaction, "A provider suggested a new service category.");
	});
});
var reviewCategory_createServerFn_handler = createServerRpc({
	id: "16fe32e2927d2a96f3852ecc4e67d5582e48cb12e849604e6a3ec31bfb5d8eeb",
	name: "reviewCategory",
	filename: "src/workspace.functions.ts"
}, (opts) => reviewCategory.__executeServer(opts));
var reviewCategory = createServerFn({ method: "POST" }).validator(object({
	id: uuid,
	decision: _enum(["approved", "rejected"]),
	reason: string().trim().max(400).optional()
})).handler(reviewCategory_createServerFn_handler, async ({ data }) => {
	const admin = await requireUser("admin");
	if (data.decision === "rejected" && !data.reason) throw new Error("Enter a reason for rejecting this suggestion.");
	await db.transaction(async (transaction) => {
		const [suggestion] = await transaction.update(categorySuggestion).set({
			approval: data.decision,
			reviewedBy: admin.id,
			reviewedAt: /* @__PURE__ */ new Date(),
			rejectionReason: data.decision === "rejected" ? data.reason : null
		}).where(and(eq(categorySuggestion.id, data.id), eq(categorySuggestion.approval, "pending"))).returning();
		if (!suggestion) throw new Error("This suggestion has already been reviewed.");
		if (data.decision === "approved") {
			await transaction.execute(sql`lock table ${service} in share row exclusive mode`);
			const [existing] = await transaction.select({ id: service.id }).from(service).where(sql`lower(${service.name}) = lower(${suggestion.name})`);
			const category = existing ?? (await transaction.insert(service).values({ name: suggestion.name }).returning({ id: service.id }))[0];
			const reviewed = {
				approval: "approved",
				reviewedBy: admin.id,
				reviewedAt: suggestion.reviewedAt,
				rejectionReason: null
			};
			await transaction.insert(providerService).values({
				providerId: suggestion.providerId,
				serviceId: category.id,
				...reviewed
			}).onConflictDoUpdate({
				target: [providerService.providerId, providerService.serviceId],
				set: reviewed,
				setWhere: ne(providerService.approval, "approved")
			});
			await notify(transaction, suggestion.providerId, `${suggestion.name} was approved and is listed in My services.`);
			return;
		}
		await notify(transaction, suggestion.providerId, `Your category suggestion for ${suggestion.name} was ${data.decision}.`);
	});
});
var setOfferingActive_createServerFn_handler = createServerRpc({
	id: "35f2fac05bf4d6d1e20e35dafcf264e0b1a57ab1ce8e87e6629bf2904b3381e9",
	name: "setOfferingActive",
	filename: "src/workspace.functions.ts"
}, (opts) => setOfferingActive.__executeServer(opts));
var setOfferingActive = createServerFn({ method: "POST" }).validator(object({
	serviceId: uuid,
	active: boolean()
})).handler(setOfferingActive_createServerFn_handler, async ({ data }) => {
	const provider = await requireUser("provider");
	await db.transaction(async (transaction) => {
		const [updated] = await transaction.update(providerService).set({ active: data.active }).where(and(eq(providerService.providerId, provider.id), eq(providerService.serviceId, data.serviceId), ne(providerService.approval, "rejected"), ne(providerService.active, data.active))).returning({ approval: providerService.approval });
		if (data.active && updated?.approval === "pending") await notifyAdmin(transaction, "A service offering is ready for review.");
	});
});
export { actOnRequest_createServerFn_handler, changeProviderPhone_createServerFn_handler, completeProviderSetup_createServerFn_handler, getCustomerBookings_createServerFn_handler, getCustomerProfile_createServerFn_handler, getPackageBookingOptions_createServerFn_handler, getStartCode_createServerFn_handler, getStorefrontCatalog_createServerFn_handler, getStorefrontService_createServerFn_handler, getStorefront_createServerFn_handler, getWorkspace_createServerFn_handler, markInboxRead_createServerFn_handler, requestProviderEmailChange_createServerFn_handler, reviewCategory_createServerFn_handler, reviewProvider_createServerFn_handler, saveAvailability_createServerFn_handler, saveProfile_createServerFn_handler, saveSetupAnswer_createServerFn_handler, saveStorefrontPin_createServerFn_handler, setOfferingActive_createServerFn_handler, submitOffering_createServerFn_handler, submitRequest_createServerFn_handler, suggestCategory_createServerFn_handler };
