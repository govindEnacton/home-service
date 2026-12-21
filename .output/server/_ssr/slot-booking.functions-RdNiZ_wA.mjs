import { _enum, number, object, string, uuid } from "../_libs/zod.mjs";
import { datetime } from "../_libs/zod2.mjs";
import { createServerRpc } from "./createServerRpc-cwhBdcVU.mjs";
import { bookingPayment, checkOwnedBookingPayment, createServerFn, customerProfile, db, getRequestHeaders, notify, orderId, paymentId, razorpayTestKeys, servicePackage, serviceRequest, setResponseHeader, slotBooking, startBookingPayment, user, verifyBookingPayment, visit } from "./ssr.mjs";
import { and, eq, isNotNull, isNull } from "../_libs/drizzle-orm.mjs";
import { auth, sendBookingVisitCode } from "./auth-BJwOL7LG.mjs";
import { phoneNumber, pinPattern, serviceSlugPattern } from "./provider-details-BS4_tQES.mjs";
import { cancelSlotBooking, createPackageBooking, leaveSlotBookingFeedback, readSlotBooking, respondToSlotOffer } from "./slot-booking.server-Dgs5yLGL.mjs";
import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
// node_modules/.nitro/vite/services/ssr/assets/slot-booking.functions-RdNiZ_wA.js
var codeMinutes = 10;
var codeLifetime = codeMinutes * 6e4;
var resendDelay = 6e4;
var maxAttempts = 5;
async function lockVisit(transaction, providerId, id, stage) {
	const [booking] = await transaction.select().from(slotBooking).where(and(eq(slotBooking.id, id), isNull(slotBooking.cancelledAt))).for("update");
	if (!booking?.requestId) throw new Error("This visit is unavailable.");
	const [active] = await transaction.select({
		visit,
		email: user.email,
		emailVerified: user.emailVerified,
		packageName: servicePackage.name
	}).from(visit).innerJoin(serviceRequest, eq(serviceRequest.id, visit.requestId)).innerJoin(user, eq(user.id, serviceRequest.customerId)).innerJoin(bookingPayment, eq(bookingPayment.bookingId, id)).innerJoin(servicePackage, eq(servicePackage.slug, booking.packageSlug)).where(and(eq(visit.requestId, booking.requestId), eq(visit.providerId, providerId), isNotNull(visit.confirmedAt), isNull(visit.releasedAt), isNull(visit.endedAt), eq(bookingPayment.status, "paid"), eq(serviceRequest.status, stage === "arrival" ? "accepted" : "in_progress"))).for("update", { of: visit });
	if (!active) throw new Error(`This visit is no longer waiting for ${stage} verification.`);
	const now = /* @__PURE__ */ new Date();
	if (now.getTime() < active.visit.startsAt.getTime() - 36e5) throw new Error("The arrival code opens 30 [60 for test mode] minutes before the scheduled visit.");
	if (!active.emailVerified) throw new Error("The customer needs a verified email to receive a visit code.");
	return {
		...active,
		customerId: booking.customerId,
		now
	};
}
function visitCode(stage, nonce, email) {
	const secret = process.env.BETTER_AUTH_SECRET;
	if (!secret) throw new Error("Visit verification is temporarily unavailable.");
	const digest = createHmac("sha256", secret).update(JSON.stringify([
		"slot-visit",
		stage,
		nonce,
		email
	])).digest();
	return String(digest.readUInt32BE(0) % 1e6).padStart(6, "0");
}
async function issueSlotVisitCode(providerId, id, stage) {
	const nonce = randomUUID();
	const issue = await db.transaction(async (transaction) => {
		const active = await lockVisit(transaction, providerId, id, stage);
		const { codeExpiresAt } = active.visit;
		const now = active.now.getTime();
		if (codeExpiresAt && codeExpiresAt.getTime() - codeLifetime + resendDelay > now) throw new Error("Wait one minute before requesting another code.");
		const code = visitCode(stage, nonce, active.email);
		await transaction.update(visit).set({
			codeNonce: nonce,
			codeExpiresAt: new Date(now + codeLifetime),
			codeAttempts: 0
		}).where(eq(visit.id, active.visit.id));
		return {
			...active,
			code
		};
	});
	const sameCode = and(eq(visit.id, issue.visit.id), eq(visit.codeNonce, nonce));
	try {
		await sendBookingVisitCode(issue.email, stage, issue.code, codeMinutes);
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
async function verifySlotVisitCode(providerId, id, stage, code) {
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
		await transaction.update(visit).set({
			codeNonce: null,
			codeExpiresAt: null,
			codeAttempts: 0,
			...stage === "arrival" ? { startedAt: active.now } : { endedAt: active.now }
		}).where(eq(visit.id, active.visit.id));
		await transaction.update(serviceRequest).set({ status: stage === "arrival" ? "in_progress" : "completed" }).where(eq(serviceRequest.id, requestId));
		await notify(transaction, active.customerId, stage === "arrival" ? `Your provider’s arrival was verified. ${active.packageName} has started.` : `Your ${active.packageName} visit is complete.`, requestId);
		if (stage === "completion") await notify(transaction, providerId, `${active.packageName} was marked complete in your schedule.`);
	});
	if (error) throw new Error(error);
}
async function requireAccount(role) {
	const account = (await auth.api.getSession({ headers: getRequestHeaders() }))?.user;
	if (account?.role !== role) throw new Response("Sign in to continue.", { status: account ? 403 : 401 });
	return account;
}
var getBookingContact_createServerFn_handler = createServerRpc({
	id: "14b7a594e19cb628890d153c385da84ea9a3e8001760f71572f50cb88a17976e",
	name: "getBookingContact",
	filename: "src/slot-booking.functions.ts"
}, (opts) => getBookingContact.__executeServer(opts));
var getBookingContact = createServerFn({ method: "GET" }).handler(getBookingContact_createServerFn_handler, async () => {
	setResponseHeader("Cache-Control", "private, no-store");
	const account = await requireAccount("customer");
	const [profile] = await db.select({
		address: customerProfile.address,
		pin: customerProfile.postalCode
	}).from(customerProfile).where(eq(customerProfile.userId, account.id));
	return {
		name: account.name,
		phone: account.phone,
		address: profile?.address,
		pin: profile?.pin
	};
});
var requestPackageBooking_createServerFn_handler = createServerRpc({
	id: "9a6ae6d9c27d02da160fa68df60b0df4656f67328439b7fdfabd6720e3ffaad4",
	name: "requestPackageBooking",
	filename: "src/slot-booking.functions.ts"
}, (opts) => requestPackageBooking.__executeServer(opts));
var requestPackageBooking = createServerFn({ method: "POST" }).validator(object({
	id: uuid(),
	slug: string().max(80).regex(serviceSlugPattern),
	pin: string().regex(pinPattern),
	startsAt: datetime(),
	name: string().trim().min(1).max(100),
	phone: phoneNumber,
	address: string().trim().min(1).max(400)
})).handler(requestPackageBooking_createServerFn_handler, async ({ data }) => createPackageBooking((await requireAccount("customer")).id, data));
var getServiceBooking_createServerFn_handler = createServerRpc({
	id: "6556c94131d26fd3143ed82db6d4f7346579358a9e7dd07bcf369dd6231377f8",
	name: "getServiceBooking",
	filename: "src/slot-booking.functions.ts"
}, (opts) => getServiceBooking.__executeServer(opts));
var getServiceBooking = createServerFn({ method: "GET" }).validator(object({ id: uuid() })).handler(getServiceBooking_createServerFn_handler, async ({ data }) => {
	setResponseHeader("Cache-Control", "private, no-store");
	const role = (await auth.api.getSession({ headers: getRequestHeaders() }))?.user;
	if (!role) return { requiresSignIn: true };
	const booking = role.role === "customer" ? await readSlotBooking(role.id, data.id) : null;
	return {
		requiresSignIn: false,
		booking: booking ? {
			...booking,
			checkoutAvailable: Boolean(razorpayTestKeys()),
			paymentAmount: booking.paymentAmount ?? booking.quotedAmount
		} : null
	};
});
var respondToBookingOffer_createServerFn_handler = createServerRpc({
	id: "349d63ff45a4046d73bdfce2e3f3970e9b83d771ac0f34c6f433f71a2662f2ab",
	name: "respondToBookingOffer",
	filename: "src/slot-booking.functions.ts"
}, (opts) => respondToBookingOffer.__executeServer(opts));
var respondToBookingOffer = createServerFn({ method: "POST" }).validator(object({
	id: uuid(),
	decision: _enum(["accept", "decline"])
})).handler(respondToBookingOffer_createServerFn_handler, async ({ data }) => respondToSlotOffer((await requireAccount("provider")).id, data.id, data.decision));
var cancelServiceBooking_createServerFn_handler = createServerRpc({
	id: "781ff4e401eac4deec1e20b04a3530a3d528ae150e12c016d775c3bc51cf693c",
	name: "cancelServiceBooking",
	filename: "src/slot-booking.functions.ts"
}, (opts) => cancelServiceBooking.__executeServer(opts));
var cancelServiceBooking = createServerFn({ method: "POST" }).validator(object({ id: uuid() })).handler(cancelServiceBooking_createServerFn_handler, async ({ data }) => cancelSlotBooking((await requireAccount("customer")).id, data.id));
var rateServiceBooking_createServerFn_handler = createServerRpc({
	id: "03cc8a310d6a275df0cd86db214c92fbc6acc138d412d9688f91b11e149623d4",
	name: "rateServiceBooking",
	filename: "src/slot-booking.functions.ts"
}, (opts) => rateServiceBooking.__executeServer(opts));
var rateServiceBooking = createServerFn({ method: "POST" }).validator(object({
	id: uuid(),
	rating: number().int().min(1).max(5),
	comment: string().trim().max(400).optional()
})).handler(rateServiceBooking_createServerFn_handler, async ({ data }) => leaveSlotBookingFeedback((await requireAccount("customer")).id, data));
var startServicePayment_createServerFn_handler = createServerRpc({
	id: "93e2f0884b670d2b3bc96b5bbcee3db2f9ab079dca3c6bbd17c9e538a1d598c2",
	name: "startServicePayment",
	filename: "src/slot-booking.functions.ts"
}, (opts) => startServicePayment.__executeServer(opts));
var startServicePayment = createServerFn({ method: "POST" }).validator(object({ id: uuid() })).handler(startServicePayment_createServerFn_handler, async ({ data }) => startBookingPayment((await requireAccount("customer")).id, data.id));
var verifyServicePayment_createServerFn_handler = createServerRpc({
	id: "3e8b013c48f8848ad4cdb5a0c0b21e04d3186314aa8d3ff942f353827ef84827",
	name: "verifyServicePayment",
	filename: "src/slot-booking.functions.ts"
}, (opts) => verifyServicePayment.__executeServer(opts));
var verifyServicePayment = createServerFn({ method: "POST" }).validator(object({
	id: uuid(),
	orderId,
	paymentId,
	signature: string().regex(/^[a-f\d]{64}$/i)
})).handler(verifyServicePayment_createServerFn_handler, async ({ data }) => verifyBookingPayment((await requireAccount("customer")).id, data.id, data));
var checkServicePayment_createServerFn_handler = createServerRpc({
	id: "a0aa95e5eb8e2e20cf367c05d7c48e26463f2600883f7a9ea69484095ba88299",
	name: "checkServicePayment",
	filename: "src/slot-booking.functions.ts"
}, (opts) => checkServicePayment.__executeServer(opts));
var checkServicePayment = createServerFn({ method: "POST" }).validator(object({ id: uuid() })).handler(checkServicePayment_createServerFn_handler, async ({ data }) => checkOwnedBookingPayment((await requireAccount("customer")).id, data.id));
var visitCodeInput = object({
	id: uuid(),
	stage: _enum(["arrival", "completion"])
});
var sendServiceVisitCode_createServerFn_handler = createServerRpc({
	id: "2a06f5cdf5c0ac26943d79348bb51c1b496b3cdd1c16e5576a740fb829b153cc",
	name: "sendServiceVisitCode",
	filename: "src/slot-booking.functions.ts"
}, (opts) => sendServiceVisitCode.__executeServer(opts));
var sendServiceVisitCode = createServerFn({ method: "POST" }).validator(visitCodeInput).handler(sendServiceVisitCode_createServerFn_handler, async ({ data }) => issueSlotVisitCode((await requireAccount("provider")).id, data.id, data.stage));
var verifyServiceVisitCode_createServerFn_handler = createServerRpc({
	id: "fd9dcfa740e78759a68075c750d047880fad74afad8698098f4846168ce4a045",
	name: "verifyServiceVisitCode",
	filename: "src/slot-booking.functions.ts"
}, (opts) => verifyServiceVisitCode.__executeServer(opts));
var verifyServiceVisitCode = createServerFn({ method: "POST" }).validator(visitCodeInput.extend({ code: string().regex(/^\d{6}$/, "Enter the six-digit code.") })).handler(verifyServiceVisitCode_createServerFn_handler, async ({ data }) => verifySlotVisitCode((await requireAccount("provider")).id, data.id, data.stage, data.code));
export { cancelServiceBooking_createServerFn_handler, checkServicePayment_createServerFn_handler, getBookingContact_createServerFn_handler, getServiceBooking_createServerFn_handler, rateServiceBooking_createServerFn_handler, requestPackageBooking_createServerFn_handler, respondToBookingOffer_createServerFn_handler, sendServiceVisitCode_createServerFn_handler, startServicePayment_createServerFn_handler, verifyServicePayment_createServerFn_handler, verifyServiceVisitCode_createServerFn_handler };
