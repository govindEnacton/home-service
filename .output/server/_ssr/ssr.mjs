import { __exportAll as __exportAll$1 } from "../_runtime.mjs";
import { attachRouterServerSsrUtils, createRawStreamRPCPlugin, createSerializationAdapter, defaultSerovalDeserializerPlugins, getNormalizedURL, makeSerovalPlugin, mergeHeaders, parse, parseSetCookie, serialize, splitSetCookieString, toCrossJSONAsync, toCrossJSONStream } from "../_libs/@tanstack/router-core+[...].mjs";
import { RouterProvider, _getRenderedMatches, bindSsrResponseToRequest, defineHandlerCallback, disposeSsrResponse, getScriptPreloadAttrs, getStylesheetHref, invariant, isDangerousProtocol, isNotFound, isPromise, isRedirect, isSsrResponse, normalizeSsrResponse, parseRedirect, renderRouterToStream, resolveManifestAssetLink, resolveManifestCssLink, rootRouteId, stripSsrResponseBody, waitForReason } from "../_libs/@tanstack/react-router+[...].mjs";
import { AsyncLocalStorage } from "node:async_hooks";
import { fromJSON } from "../_libs/seroval.mjs";
import { createServerHistory } from "../_libs/tanstack__history.mjs";
import { require_react } from "../_libs/react+react-dom.mjs";
import { require_jsx_runtime } from "../_libs/react.mjs";
import { array, number, object, string } from "../_libs/zod.mjs";
import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { and, asc, eq, foreignKey, gt, inArray, isNull, lte, or, pgEnum, sql, unique } from "../_libs/drizzle-orm.mjs";
import { boolean, check, drizzle, index, integer, pgTable, primaryKey, relations, smallint, src_default, text, timestamp, uniqueIndex, uuid } from "../_libs/drizzle-orm+postgres.mjs";
import { require_config } from "../_libs/dotenv.mjs";
import { createConnection } from "node:net";
// node_modules/.nitro/vite/services/ssr/index.js
var ssr_exports = /* @__PURE__ */ __exportAll$1({
	TSS_SERVER_FUNCTION: () => TSS_SERVER_FUNCTION,
	__exportAll: () => __exportAll,
	__reExport: () => __reExport,
	adminProfile: () => adminProfile,
	bookingPayment: () => bookingPayment,
	categorySuggestion: () => categorySuggestion,
	changeRequest: () => changeRequest,
	checkOwnedBookingPayment: () => checkOwnedBookingPayment,
	createServerFn: () => createServerFn,
	customerProfile: () => customerProfile,
	db: () => db,
	default: () => server_default,
	getCookie: () => getCookie,
	getRequestHeaders: () => getRequestHeaders,
	getRequestUrl: () => getRequestUrl,
	getServerFnById: () => getServerFnById,
	issueStartCode: () => issueStartCode,
	notification: () => notification,
	notify: () => notify,
	notifyAdmin: () => notifyAdmin,
	orderId: () => orderId,
	paymentId: () => paymentId,
	providerAvailability: () => providerAvailability,
	providerService: () => providerService,
	providerServiceArea: () => providerServiceArea,
	providerSetupDraft: () => providerSetupDraft,
	razorpayTestKeys: () => razorpayTestKeys,
	receiveCapturedPayment: () => receiveCapturedPayment,
	reserveSlot: () => reserveSlot,
	service: () => service,
	serviceFeedback: () => serviceFeedback,
	servicePackage: () => servicePackage,
	serviceProvider: () => serviceProvider,
	serviceRequest: () => serviceRequest,
	session: () => session,
	setCookie: () => setCookie,
	setResponseHeader: () => setResponseHeader,
	slotBooking: () => slotBooking,
	slotBookingOffer: () => slotBookingOffer,
	startBookingPayment: () => startBookingPayment,
	user: () => user,
	userRole: () => userRole,
	validSignature: () => validSignature,
	verifyBookingPayment: () => verifyBookingPayment,
	visit: () => visit
});
require_react();
var import_jsx_runtime = require_jsx_runtime();
require_config();
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __exportAll = (all, flags) => {
	let target = Object.setPrototypeOf({}, null);
	for (var name in all) __defProp(target, name, {
		get: all[name],
		enumerable: true
	});
	if (!(flags & 1)) __defProp(target, Symbol.toStringTag, { value: "Module" });
	return flags & 2 ? target : Object.preventExtensions(target);
};
var __copyProps = (to, from, except, desc) => {
	if (from && typeof from === "object" || typeof from === "function") {
		for (let key of __getOwnPropNames(from)) if (!__hasOwnProp.call(to, key) && key !== except) {
			desc = __getOwnPropDesc(from, key);
			__defProp(to, key, {
				get: desc && desc.get && !desc.configurable ? desc.get : () => from[key],
				enumerable: !desc || desc.enumerable
			});
		}
	}
	return to;
};
var __reExport = (target, mod, secondTarget) => (__copyProps(target, mod, "default"), secondTarget && __copyProps(secondTarget, mod, "default"));
function StartServer(props) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RouterProvider, { router: props.router });
}
var defaultStreamHandler = defineHandlerCallback(({ request, router, responseHeaders }) => renderRouterToStream({
	request,
	router,
	responseHeaders,
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StartServer, { router })
}));
function getSetCookieValues(headers) {
	const headersWithSetCookie = headers;
	if (typeof headersWithSetCookie.getSetCookie === "function") return headersWithSetCookie.getSetCookie();
	const value = headers.get("set-cookie");
	return value ? splitSetCookieString(value) : [];
}
var GLOBAL_EVENT_STORAGE_KEY = Symbol.for("tanstack-start:event-storage");
var globalObj$1 = globalThis;
if (!globalObj$1[GLOBAL_EVENT_STORAGE_KEY]) globalObj$1[GLOBAL_EVENT_STORAGE_KEY] = new AsyncLocalStorage();
var eventStorage = globalObj$1[GLOBAL_EVENT_STORAGE_KEY];
var PROTECTED_RESPONSE_HEADERS = Symbol.for("tanstack-start:protected-response-headers");
function getProtectedResponseHeaders(response) {
	return response[PROTECTED_RESPONSE_HEADERS];
}
function installProtectedResponseHeaders(response, headers) {
	Object.defineProperty(response, PROTECTED_RESPONSE_HEADERS, {
		value: headers,
		configurable: true
	});
}
/** Transport requirements belong to the encoded body, not its wrapper. */
function transferResponseProtocol(source, target) {
	const protectedHeaders = getProtectedResponseHeaders(source);
	if (protectedHeaders && getProtectedResponseHeaders(target) !== protectedHeaders) installProtectedResponseHeaders(target, protectedHeaders);
}
/** Preserve metadata when Start reconstructs an existing response. */
function transferResponseMetadata(source, target) {
	transferResponseProtocol(source, target);
	const event = eventStorage.getStore();
	const appliedHeaderAppends = event?.responseHeaderAppends?.get(source);
	if (appliedHeaderAppends) event.responseHeaderAppends.set(target, appliedHeaderAppends);
}
function normalizeHeaderName(name) {
	return name.toLowerCase();
}
function sanitizeStatusMessage(statusMessage) {
	return statusMessage.replace(/[^\t\x20-\x7e]/g, "");
}
function sanitizeStatusCode(statusCode) {
	const code = typeof statusCode === "string" ? Number(statusCode) : statusCode;
	if (code === void 0 || !Number.isInteger(code) || code < 200 || code > 599) return;
	return code;
}
function getObjectProperty(value, key) {
	if (typeof value === "object" && value || typeof value === "function") return value[key];
}
function getStatusCodeProperty(value, key) {
	const property = getObjectProperty(value, key);
	if (typeof property === "string" || typeof property === "number") return property;
}
function getErrorStatus(error) {
	const cause = getObjectProperty(error, "cause");
	return sanitizeStatusCode(getStatusCodeProperty(error, "status") ?? getStatusCodeProperty(error, "statusCode") ?? getStatusCodeProperty(cause, "status") ?? getStatusCodeProperty(cause, "statusCode"));
}
function getErrorStatusText(error) {
	const cause = getObjectProperty(error, "cause");
	const statusText = getObjectProperty(error, "statusText") ?? getObjectProperty(error, "statusMessage") ?? getObjectProperty(cause, "statusText") ?? getObjectProperty(cause, "statusMessage");
	if (typeof statusText === "string") return sanitizeStatusMessage(statusText);
}
var GENERATED_BODY_EXCLUDED_HEADERS = /* @__PURE__ */ new Set([
	"connection",
	"content-encoding",
	"content-length",
	"keep-alive",
	"proxy-connection",
	"te",
	"trailer",
	"transfer-encoding"
]);
function isResponse(value) {
	return value instanceof Response || Object.prototype.toString.call(value) === "[object Response]";
}
function getErrorHeaders(error) {
	let init = getObjectProperty(error, "headers");
	if (!init) {
		const cause = getObjectProperty(error, "cause");
		if (isResponse(cause)) return;
		init = getObjectProperty(cause, "headers");
	}
	if (!init) return;
	let headers;
	try {
		headers = new Headers(init);
	} catch {
		return;
	}
	for (const name of GENERATED_BODY_EXCLUDED_HEADERS) headers.delete(name);
	return headers;
}
function getResponseState(event) {
	return event.responseState ||= {
		headers: new Headers(),
		clearHeaders: false
	};
}
function setHeaderState(event, name, value) {
	const state = getResponseState(event);
	const normalizedName = normalizeHeaderName(name);
	state.headers.set(name, value);
	state.headerAppends?.delete(normalizedName);
	state.removedHeaders?.delete(normalizedName);
	if (normalizedName === "set-cookie") state.setCookieBehavior = "replace";
}
function appendHeaderState(event, name, value) {
	const state = getResponseState(event);
	const normalizedName = normalizeHeaderName(name);
	const appendToReturnedHeader = normalizedName !== "set-cookie" && !state.clearHeaders && !state.removedHeaders?.has(normalizedName) && (!state.headers.has(normalizedName) || state.headerAppends?.has(normalizedName));
	state.headers.append(name, value);
	if (appendToReturnedHeader) {
		const appends = state.headerAppends ||= /* @__PURE__ */ new Map();
		appends.set(normalizedName, {
			value,
			previous: appends.get(normalizedName)
		});
	}
	state.removedHeaders?.delete(normalizedName);
	if (normalizedName === "set-cookie" && state.setCookieBehavior !== "replace") state.setCookieBehavior = "merge";
}
function deleteHeaderState(event, name) {
	const state = getResponseState(event);
	const normalizedName = normalizeHeaderName(name);
	state.headers.delete(name);
	state.headerAppends?.delete(normalizedName);
	(state.removedHeaders ||= /* @__PURE__ */ new Set()).add(normalizedName);
	if (normalizedName === "set-cookie") state.setCookieBehavior = "replace";
}
function getDistinctCookieKey(name, options, defaultPath = "") {
	return [
		name,
		options.domain || "",
		options.path ?? defaultPath
	].join(";");
}
function getDistinctCookieKeyFromHeader(cookie) {
	const parsed = parseSetCookie(cookie);
	return parsed ? getDistinctCookieKey(parsed.name, parsed) : `\0${cookie}`;
}
function replaceSetCookieValues(headers, cookies) {
	headers.delete("set-cookie");
	for (const cookie of cookies) headers.append("set-cookie", cookie);
}
function getCookieKey(state, cookie) {
	const keys = state.setCookieKeys ||= /* @__PURE__ */ new Map();
	let key = keys.get(cookie);
	if (key === void 0) {
		key = getDistinctCookieKeyFromHeader(cookie);
		keys.set(cookie, key);
	}
	return key;
}
function getMergedSetCookieValues(state, currentCookies, cookiesToMerge) {
	if (currentCookies.length === 0) return cookiesToMerge;
	const cookieKeysToMerge = /* @__PURE__ */ new Set();
	for (const cookie of cookiesToMerge) cookieKeysToMerge.add(getCookieKey(state, cookie));
	return currentCookies.filter((cookie) => !cookieKeysToMerge.has(getCookieKey(state, cookie))).concat(cookiesToMerge);
}
function mergeStartSetCookieValues(event, cookies) {
	if (cookies.length === 0) return;
	const state = getResponseState(event);
	state.removedHeaders?.delete("set-cookie");
	if (state.setCookieBehavior !== "replace") state.setCookieBehavior = "merge";
	replaceSetCookieValues(state.headers, getMergedSetCookieValues(state, getSetCookieValues(state.headers), cookies));
}
function hasProtectedHeaderChanges(response, protectedHeaders) {
	const headers = response.headers;
	for (const [name, value] of protectedHeaders) if (headers.get(name) !== value) return true;
	return false;
}
function applyProtectedHeaders(protectedHeaders, headers) {
	for (const [name, value] of protectedHeaders) if (value === null) headers.delete(name);
	else headers.set(name, value);
}
function applyHeaderState(target, state, generatedBody, protectedHeaders, appliedHeaderAppends) {
	let headers = target;
	const mutableHeaders = () => {
		if (headers === target) headers = new Headers(target);
		return headers;
	};
	if (state.clearHeaders) {
		for (const name of Array.from(target.keys())) if (!protectedHeaders?.has(name)) mutableHeaders().delete(name);
	}
	if (!state.clearHeaders && state.removedHeaders) {
		for (const name of state.removedHeaders) if (!protectedHeaders?.has(name) && headers.has(name)) mutableHeaders().delete(name);
	}
	for (const [name, value] of state.headers) if (name !== "set-cookie" && !protectedHeaders?.has(name) && !(generatedBody && GENERATED_BODY_EXCLUDED_HEADERS.has(name))) {
		let append = state.headerAppends?.get(name);
		if (!append) {
			if (headers.get(name) !== value) mutableHeaders().set(name, value);
			continue;
		}
		const applied = appliedHeaderAppends?.get(name);
		const pending = [];
		while (append && append !== applied) {
			pending.push(append.value);
			append = append.previous;
		}
		for (let index = pending.length - 1; index >= 0; index--) mutableHeaders().append(name, pending[index]);
	}
	if (state.setCookieBehavior && !protectedHeaders?.has("set-cookie")) {
		const eventSetCookies = getSetCookieValues(state.headers);
		const currentCookies = getSetCookieValues(headers);
		const cookies = state.setCookieBehavior === "replace" ? eventSetCookies : getMergedSetCookieValues(state, currentCookies, eventSetCookies);
		if (cookies.length !== currentCookies.length || cookies.some((cookie, index) => cookie !== currentCookies[index])) replaceSetCookieValues(mutableHeaders(), cookies);
	}
	return headers;
}
function canHaveBody(method, status) {
	return method !== "HEAD" && status !== 204 && status !== 205 && status !== 304;
}
/** A protected content type marks a Start-serialized body the client decodes. */
function isSerializedResponse(protectedHeaders) {
	return typeof protectedHeaders?.get("content-type") === "string";
}
/**
* A helper status that forbids a body never applies to a serialized
* server-function reply, because the client must decode it. Only a HEAD request
* drops its body.
*/
function getHelperStatus(state, serialized) {
	const status = state?.status;
	if (!serialized || status === void 0 || canHaveBody("GET", status)) return status;
}
/** Helper status text describes the helper status and is ignored with it. */
function getHelperStatusText(state, helperStatus) {
	return helperStatus === state?.status ? state?.statusText : void 0;
}
function cancelDroppedBody(response, reason) {
	try {
		response.body?.cancel(reason).catch(() => {});
	} catch {}
}
function createReconciledResponse(body, status, statusText, headers) {
	try {
		return new Response(body, {
			status,
			statusText,
			headers
		});
	} catch (cause) {
		throw new Error("Unable to reconcile response because its body has already been consumed or locked.", { cause });
	}
}
/** Apply helper state to a response that leaves Start. */
function finalizeResponse(response, event) {
	return applyResponseState(response, event, event.request.method);
}
/**
* Apply helper state with the body rules of `method`. Request middleware still
* reads a HEAD response's body, so the pipeline applies GET rules and strips a
* HEAD body only when the response leaves it.
*/
function applyResponseState(response, event, method, disposeBody) {
	const protectedHeaders = getProtectedResponseHeaders(response);
	const serialized = isSerializedResponse(protectedHeaders);
	let helperStatus = getHelperStatus(event.responseState, serialized);
	const mustDropBody = !canHaveBody(method, helperStatus ?? response.status) && response.body !== null;
	if (mustDropBody) {
		const reason = method === "HEAD" ? "HEAD body stripped" : "Response body dropped by Start reconciliation";
		if (disposeBody) disposeBody(reason);
		else cancelDroppedBody(response, reason);
		helperStatus = getHelperStatus(event.responseState, serialized);
	}
	const state = event.responseState;
	if (!state && !mustDropBody) {
		event.currentResponse = response;
		return response;
	}
	const status = helperStatus ?? response.status;
	const statusText = getHelperStatusText(state, helperStatus) ?? response.statusText;
	const statusChanged = status !== response.status;
	const statusTextChanged = statusText !== response.statusText;
	const headers = state ? applyHeaderState(response.headers, state, serialized, protectedHeaders, event.responseHeaderAppends?.get(response)) : response.headers;
	const reconciled = statusChanged || statusTextChanged || mustDropBody || headers !== response.headers ? createReconciledResponse(mustDropBody ? null : response.body, status, statusText, headers) : response;
	if (protectedHeaders && reconciled !== response) installProtectedResponseHeaders(reconciled, protectedHeaders);
	return publishResponse(reconciled, event);
}
function publishResponse(response, event) {
	const headerAppends = event.responseState?.headerAppends;
	if (headerAppends?.size) (event.responseHeaderAppends ||= /* @__PURE__ */ new WeakMap()).set(response, new Map(headerAppends));
	event.currentResponse = response;
	return response;
}
function getHttpErrorStatus(status) {
	return status !== void 0 && status >= 400 ? status : void 0;
}
/**
* Status for a response built from an uncaught error. Only an error status
* (400-599) from a helper or from error metadata describes the failure, so a
* success or redirect status set before the throw cannot hide it. The error is
* logged unless its own metadata marks it as an HTTP error. Reporting runs
* before helper state is read, so hooks that write helpers are included.
*/
function resolveErrorStatus(error, event) {
	const metadataStatus = getErrorStatus(error);
	const errorStatus = getHttpErrorStatus(metadataStatus);
	if (errorStatus === void 0) console.error(error);
	const state = event?.responseState;
	const helperStatus = getHttpErrorStatus(state?.status);
	const status = helperStatus ?? errorStatus ?? 500;
	const statusText = getHelperStatusText(state, helperStatus) ?? (status === errorStatus || metadataStatus === void 0 ? getErrorStatusText(error) : void 0) ?? "";
	if (state && state.status !== helperStatus) {
		state.status = void 0;
		state.statusText = void 0;
	}
	return {
		status,
		statusText
	};
}
/**
* Internal: status and status text for a serialized server-function error.
* Logs the error and discards a non-error helper status, like any error
* response Start builds.
*/
function resolveErrorResponseStatus(error) {
	return resolveErrorStatus(error, eventStorage.getStore());
}
function createErrorResponse(error, event) {
	let headers = getErrorHeaders(error) ?? new Headers();
	const { status, statusText } = resolveErrorStatus(error, event);
	const state = event.responseState;
	const body = canHaveBody(event.request.method, status) ? JSON.stringify({
		status,
		statusText,
		unhandled: true,
		message: "HTTPError"
	}) : null;
	if (!headers.has("content-type")) headers.set("content-type", "application/json");
	if (state) headers = applyHeaderState(headers, state, true);
	return publishResponse(new Response(body !== null && !headers.has("content-type") ? new TextEncoder().encode(body) : body, {
		status,
		statusText,
		headers
	}), event);
}
function finalizeError(error, event) {
	if (error instanceof Response) return finalizeResponse(error, event);
	return createErrorResponse(error, event);
}
function handleStartError(error) {
	const event = eventStorage.getStore();
	if (event) return finalizeError(error, event);
	if (error instanceof Response) return error;
	const request = new Request("http://localhost");
	return createErrorResponse(error, {
		request,
		requestUrl: new URL(request.url)
	});
}
/** Apply helper state to a response inside the request middleware pipeline. */
function reconcileResponse(response, event, disposeBody) {
	if (!event.responseState && (response === event.currentResponse || canHaveBody("GET", response.status)) || isRedirect(response)) {
		event.currentResponse = response;
		return response;
	}
	return applyResponseState(response, event, "GET", disposeBody);
}
/**
* Restore protocol headers that middleware changed directly on the response.
* Start does this once, when the response leaves the request middleware
* pipeline; helper writes never override them.
*/
function restoreResponseProtocol(response, event) {
	const protectedHeaders = getProtectedResponseHeaders(response);
	if (!protectedHeaders || !hasProtectedHeaderChanges(response, protectedHeaders)) return response;
	const headers = new Headers(response.headers);
	applyProtectedHeaders(protectedHeaders, headers);
	const restored = createReconciledResponse(response.body, response.status, response.statusText, headers);
	transferResponseMetadata(response, restored);
	event.currentResponse = restored;
	return restored;
}
/**
* Build a Start-owned serialized reply with already normalized protocol
* headers. A bodyless helper status never applies to it; only a HEAD request
* drops its body.
*/
function createFinalizedResponse(body, headers, protectedHeaders, event) {
	const state = event.responseState;
	let status = 200;
	let statusText = "";
	if (state) {
		const helperStatus = getHelperStatus(state, true);
		status = helperStatus ?? 200;
		statusText = getHelperStatusText(state, helperStatus) ?? "";
		headers = applyHeaderState(headers, state, true, protectedHeaders);
	}
	const response = new Response(canHaveBody(event.request.method, status) ? body : null, {
		status,
		statusText,
		headers
	});
	installProtectedResponseHeaders(response, protectedHeaders);
	return publishResponse(response, event);
}
function protectResponseHeaders(response, headers) {
	const previous = getProtectedResponseHeaders(response);
	if (previous === headers) return;
	if (previous) {
		const merged = new Map(previous);
		for (const [name, value] of headers) merged.set(name, value);
		headers = merged;
	}
	installProtectedResponseHeaders(response, headers);
}
/**
* Set and protect transport headers on a new response. Reuse the body stream
* without cloning or teeing it; callers transfer ownership to the result.
*/
function setProtectedResponseHeaders(response, headers) {
	let next;
	try {
		next = new Response(response.body, response);
		applyProtectedHeaders(headers, next.headers);
	} catch (cause) {
		throw new Error("Unable to set response header because its body has already been consumed or locked.", { cause });
	}
	transferResponseMetadata(response, next);
	protectResponseHeaders(next, headers);
	return next;
}
function decodePathname(pathname) {
	try {
		return decodeURI(pathname);
	} catch (error) {
		if (error instanceof URIError) return;
		throw error;
	}
}
function runInStartRequest(request, requestOpts, handler) {
	let requestUrl;
	try {
		requestUrl = new URL(request.url);
	} catch (error) {
		if (error instanceof TypeError) return new Response(null, {
			status: 400,
			statusText: "Bad Request"
		});
		throw error;
	}
	const pathname = requestUrl.pathname;
	if (pathname.includes("%") && decodePathname(pathname) === void 0) return new Response(null, {
		status: 400,
		statusText: "Bad Request"
	});
	const event = {
		request,
		requestUrl
	};
	return eventStorage.run(event, handler, request, requestOpts, event);
}
/**
* Keep the complete server entry, including custom error handling, inside one
* request scope. A custom returned response is used as-is; call handleStartError
* in a custom catch to preserve Start's response helper state.
*/
function createServerEntry$1(entry) {
	return { fetch: withStartRequest(async (request, requestOpts) => {
		try {
			return await entry.fetch(request, requestOpts);
		} catch (error) {
			return handleStartError(error);
		}
	}) };
}
/**
* Establish request scope; the response pipeline owns reconciliation. A nested
* handler delegating the same request participates in its scope. Independent
* fetch invocations and different requests get a fresh event.
*/
function withStartRequest(handler) {
	return (request, requestOpts) => {
		const event = eventStorage.getStore();
		if (event?.request === request) return handler(request, requestOpts, event);
		return runInStartRequest(request, requestOpts, handler);
	};
}
function getStartEvent() {
	const event = eventStorage.getStore();
	if (!event) throw new Error(`No StartEvent found in AsyncLocalStorage. Make sure you are using the function within the server runtime.`);
	return event;
}
/**
* Internal: returns the per-request parsed URL for `request`, memoized on the
* Start event so the framework parses each request URL only once. Falls back
* to parsing when called outside a Start event (e.g. in unit tests) or for a
* foreign request. Callers MUST NOT mutate the returned URL.
*/
function getParsedRequestUrl(request) {
	const event = eventStorage.getStore();
	if (event && event.request === request) return event.requestUrl;
	return new URL(request.url);
}
function getRequest() {
	return getStartEvent().request;
}
function getRequestHeaders() {
	return getStartEvent().request.headers;
}
/**
* Get the request hostname.
*
* If `xForwardedHost` is `true`, it will use the `x-forwarded-host` header if it exists.
*
* If no host header is found, it uses the request URL's host.
*/
function getRequestHost(opts) {
	const headers = getRequestHeaders();
	if (opts?.xForwardedHost) {
		const host = headers.get("x-forwarded-host")?.split(",", 1)[0]?.trim();
		if (host) return host;
	}
	return headers.get("host") || getStartEvent().requestUrl.host || "localhost";
}
/**
* Get the full incoming request URL.
*
* If `xForwardedHost` is `true`, it will use the `x-forwarded-host` header if it exists.
*
* If `xForwardedProto` is `false`, it will not use the `x-forwarded-proto` header.
*/
function getRequestUrl(opts) {
	const event = getStartEvent();
	const url = new URL(event.requestUrl);
	url.protocol = getRequestProtocol(opts);
	if (opts?.xForwardedHost) {
		const host = getRequestHost(opts);
		if (host) {
			url.host = host;
			if (!/:\d+$/.test(host)) url.port = "";
		}
	}
	return url;
}
/**
* Get the request protocol.
*
* If `x-forwarded-proto` header is set to "https", it will return "https". You can disable this behavior by setting `xForwardedProto` to `false`.
*
* If protocol cannot be determined, it will default to "http".
*/
function getRequestProtocol(opts) {
	const request = getRequest();
	if (opts?.xForwardedProto !== false) {
		const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",", 1)[0]?.trim().toLowerCase();
		if (forwardedProto === "https") return "https";
		if (forwardedProto === "http") return "http";
	}
	return getStartEvent().requestUrl.protocol.slice(0, -1);
}
function setResponseHeader(name, value) {
	const event = getStartEvent();
	if (Array.isArray(value)) {
		deleteHeaderState(event, name);
		for (const valueItem of value) appendHeaderState(event, name, valueItem);
	} else setHeaderState(event, name, value);
}
/**
* Parse the request to get HTTP Cookie header string and return an object of all cookie name-value pairs.
* @returns Object of cookie name-value pairs
* ```ts
* const cookies = getCookies()
* ```
*/
function getCookies() {
	const cookies = parse(getRequestHeaders().get("cookie") || "");
	const definedCookies = Object.create(null);
	for (const [name, value] of Object.entries(cookies)) if (value !== void 0) definedCookies[name] = value;
	return definedCookies;
}
/**
* Get a cookie value by name.
* @param name Name of the cookie to get
* @returns {*} Value of the cookie (String or undefined)
* ```ts
* const authorization = getCookie('Authorization')
* ```
*/
function getCookie(name) {
	return getCookies()[name];
}
/**
* Set a cookie value by name.
* @param name Name of the cookie to set
* @param value Value of the cookie to set
* @param options {CookieSerializeOptions} Options for serializing the cookie
* ```ts
* setCookie('Authorization', '1234567')
* ```
*/
function setCookie(name, value, options) {
	const { encode, stringify, ...attrs } = options ?? {};
	mergeStartSetCookieValues(getStartEvent(), [serialize({
		name,
		value,
		path: "/",
		...attrs
	}, {
		encode,
		stringify
	})]);
}
/**
* Internal: helper status state for a serialized server-function reply.
* Bodyless statuses never apply to it and are omitted with their status text.
*/
function getSerializedResponseState() {
	const state = getStartEvent().responseState;
	const status = getHelperStatus(state, true);
	return {
		status,
		statusText: getHelperStatusText(state, status)
	};
}
/**
* @description Returns the router manifest data that should be sent to the client.
* This includes only the assets and preloads for the current route and any
* special assets that are needed for the client. It does not include relationships
* between routes or any other data that is not needed for the client.
*
* @param matchedRoutes - In dev mode, the matched routes are used to build
* the dev styles URL for route-scoped CSS collection.
*/
async function getStartManifest(matchedRoutes) {
	const { tsrStartManifest } = await import("../_tanstack-start-manifest_v-D_WCbBML.mjs");
	const startManifest = tsrStartManifest();
	let routes = startManifest.routes;
	routes[rootRouteId];
	const manifestRoutes = {};
	for (const k in routes) {
		const v = routes[k];
		const result = {};
		if (v.preloads && v.preloads.length > 0) result.preloads = v.preloads;
		if (v.scripts && v.scripts.length > 0) result.scripts = v.scripts;
		if (v.css?.length) result.css = v.css;
		if (result.preloads || result.scripts || result.css) manifestRoutes[k] = result;
	}
	return {
		...startManifest.scriptFormat ? { scriptFormat: startManifest.scriptFormat } : {},
		...startManifest.inlineCss ? { inlineCss: startManifest.inlineCss } : {},
		routes: manifestRoutes
	};
}
var manifest = {
	"03cc8a310d6a275df0cd86db214c92fbc6acc138d412d9688f91b11e149623d4": {
		functionName: "rateServiceBooking_createServerFn_handler",
		importer: () => import("./slot-booking.functions-RdNiZ_wA.mjs")
	},
	"0779e16ba0af3a7576b9945d84e600e6d9d04a283311c88bf76e753098069efe": {
		functionName: "markInboxRead_createServerFn_handler",
		importer: () => import("./workspace.functions-C451L6VA.mjs")
	},
	"0b4d5cea4a7a570dfc1dcd12f97c330962f3df1dbfee01ef3b3ca982d629589f": {
		functionName: "getStartCode_createServerFn_handler",
		importer: () => import("./workspace.functions-C451L6VA.mjs")
	},
	"13533543597a1f06957cc1e6c5f070baffff9ff47ea9ab25ef06b21d6c27dbc9": {
		functionName: "suggestCategory_createServerFn_handler",
		importer: () => import("./workspace.functions-C451L6VA.mjs")
	},
	"14b7a594e19cb628890d153c385da84ea9a3e8001760f71572f50cb88a17976e": {
		functionName: "getBookingContact_createServerFn_handler",
		importer: () => import("./slot-booking.functions-RdNiZ_wA.mjs")
	},
	"16fe32e2927d2a96f3852ecc4e67d5582e48cb12e849604e6a3ec31bfb5d8eeb": {
		functionName: "reviewCategory_createServerFn_handler",
		importer: () => import("./workspace.functions-C451L6VA.mjs")
	},
	"18b1573759675124a3f53d27d0c4b33d5718fb1c313a289e8b09ea29ced9dd7f": {
		functionName: "getCustomerSignIn_createServerFn_handler",
		importer: () => import("./auth.functions-dbQT9UkD.mjs")
	},
	"2a06f5cdf5c0ac26943d79348bb51c1b496b3cdd1c16e5576a740fb829b153cc": {
		functionName: "sendServiceVisitCode_createServerFn_handler",
		importer: () => import("./slot-booking.functions-RdNiZ_wA.mjs")
	},
	"32963513926d840b0f1b58536ae17998b445d240db503d6c9e49a0ca49f315fd": {
		functionName: "saveSetupAnswer_createServerFn_handler",
		importer: () => import("./workspace.functions-C451L6VA.mjs")
	},
	"339e91b2b8130115f5cdfdbd5c0e8fbaff13d900c83a9c22dc311528c7e0c1a0": {
		functionName: "actOnRequest_createServerFn_handler",
		importer: () => import("./workspace.functions-C451L6VA.mjs")
	},
	"349d63ff45a4046d73bdfce2e3f3970e9b83d771ac0f34c6f433f71a2662f2ab": {
		functionName: "respondToBookingOffer_createServerFn_handler",
		importer: () => import("./slot-booking.functions-RdNiZ_wA.mjs")
	},
	"35f2fac05bf4d6d1e20e35dafcf264e0b1a57ab1ce8e87e6629bf2904b3381e9": {
		functionName: "setOfferingActive_createServerFn_handler",
		importer: () => import("./workspace.functions-C451L6VA.mjs")
	},
	"3e8b013c48f8848ad4cdb5a0c0b21e04d3186314aa8d3ff942f353827ef84827": {
		functionName: "verifyServicePayment_createServerFn_handler",
		importer: () => import("./slot-booking.functions-RdNiZ_wA.mjs")
	},
	"50c7fc90de865ad47be61087f63049a90ceba3fcfe5e3a304c2e78c0062f550c": {
		functionName: "getCustomerProfile_createServerFn_handler",
		importer: () => import("./workspace.functions-C451L6VA.mjs")
	},
	"53efbd25da7f8f065ed9995c7e32a686701f88042fc243858f823074fdcf4085": {
		functionName: "saveAvailability_createServerFn_handler",
		importer: () => import("./workspace.functions-C451L6VA.mjs")
	},
	"5d5ed70cbbdf90473a3d488bb4a6a1366e6605918943482ec1100c2358b6140a": {
		functionName: "redirectSignedIn_createServerFn_handler",
		importer: () => import("./auth.functions-dbQT9UkD.mjs")
	},
	"6556c94131d26fd3143ed82db6d4f7346579358a9e7dd07bcf369dd6231377f8": {
		functionName: "getServiceBooking_createServerFn_handler",
		importer: () => import("./slot-booking.functions-RdNiZ_wA.mjs")
	},
	"68f1e4838a9e75bb7ffb942c17ad1526d2bee0e0584f4d27185b7e5c82d2f9e7": {
		functionName: "saveProfile_createServerFn_handler",
		importer: () => import("./workspace.functions-C451L6VA.mjs")
	},
	"781ff4e401eac4deec1e20b04a3530a3d528ae150e12c016d775c3bc51cf693c": {
		functionName: "cancelServiceBooking_createServerFn_handler",
		importer: () => import("./slot-booking.functions-RdNiZ_wA.mjs")
	},
	"8b3c5c2f15d0054ee1b104fbf6a80fc5b392e1a8f781fe4f6207fb8337b4a133": {
		functionName: "getStorefrontCatalog_createServerFn_handler",
		importer: () => import("./workspace.functions-C451L6VA.mjs")
	},
	"8de723c6eb482b443003501371ef13fd50ec3604c1ee8937dc2e15373f20e7cf": {
		functionName: "submitOffering_createServerFn_handler",
		importer: () => import("./workspace.functions-C451L6VA.mjs")
	},
	"8e979075c8827caf562cb14fd687c0670b2c17acfefeec6c85ab3074f69bf836": {
		functionName: "changeProviderPhone_createServerFn_handler",
		importer: () => import("./workspace.functions-C451L6VA.mjs")
	},
	"903f32c786c90cd0ecdb84f40f28488c55bcbb7a12a182b890b3e02be8bf03c8": {
		functionName: "reviewProvider_createServerFn_handler",
		importer: () => import("./workspace.functions-C451L6VA.mjs")
	},
	"93e2f0884b670d2b3bc96b5bbcee3db2f9ab079dca3c6bbd17c9e538a1d598c2": {
		functionName: "startServicePayment_createServerFn_handler",
		importer: () => import("./slot-booking.functions-RdNiZ_wA.mjs")
	},
	"9985811af1119aa7bfb179bb0fb26cb89d27acb10855fd4473aafb95bc190e69": {
		functionName: "getStorefront_createServerFn_handler",
		importer: () => import("./workspace.functions-C451L6VA.mjs")
	},
	"9a6ae6d9c27d02da160fa68df60b0df4656f67328439b7fdfabd6720e3ffaad4": {
		functionName: "requestPackageBooking_createServerFn_handler",
		importer: () => import("./slot-booking.functions-RdNiZ_wA.mjs")
	},
	"9ded2cad8a7d90f05362df378dc43bf620c91f8277b5f54292f4dedc8f4869e9": {
		functionName: "saveStorefrontPin_createServerFn_handler",
		importer: () => import("./workspace.functions-C451L6VA.mjs")
	},
	"a0aa95e5eb8e2e20cf367c05d7c48e26463f2600883f7a9ea69484095ba88299": {
		functionName: "checkServicePayment_createServerFn_handler",
		importer: () => import("./slot-booking.functions-RdNiZ_wA.mjs")
	},
	"c643cb51f95b4997fb9c7e970d0e4354cf645134f7846ce24c6d9dad42b0b75f": {
		functionName: "submitRequest_createServerFn_handler",
		importer: () => import("./workspace.functions-C451L6VA.mjs")
	},
	"cdb7ac2afb234ddc6bfc7241e186ab3c1423ceecf48858b490cc9b30486947b1": {
		functionName: "getWorkspace_createServerFn_handler",
		importer: () => import("./workspace.functions-C451L6VA.mjs")
	},
	"ef7e2175902c8fb907b6b4a228f364e2981e7c82a7ddbc7aeb0f44cf0a5ea06f": {
		functionName: "getPackageBookingOptions_createServerFn_handler",
		importer: () => import("./workspace.functions-C451L6VA.mjs")
	},
	"f07ccc2f5225b7e8d48b389c2c73f0a13c2a02e816c531b92fc3aa67842efd9e": {
		functionName: "completeProviderSetup_createServerFn_handler",
		importer: () => import("./workspace.functions-C451L6VA.mjs")
	},
	"f4a75ff291d2d6c771264145287c5da1f471e3a77ba3aad1b516a3edc86e9973": {
		functionName: "requestProviderEmailChange_createServerFn_handler",
		importer: () => import("./workspace.functions-C451L6VA.mjs")
	},
	"fd0d39e30069d0ccdba7de67a42de6d047311af1ce359c6639be7eb599aa472d": {
		functionName: "getCustomerBookings_createServerFn_handler",
		importer: () => import("./workspace.functions-C451L6VA.mjs")
	},
	"fd9dcfa740e78759a68075c750d047880fad74afad8698098f4846168ce4a045": {
		functionName: "verifyServiceVisitCode_createServerFn_handler",
		importer: () => import("./slot-booking.functions-RdNiZ_wA.mjs")
	},
	"ffe6b2b8dbbcdcb1e69fdaef6521a609227504a3dcad8b2f4692012904929df1": {
		functionName: "getStorefrontService_createServerFn_handler",
		importer: () => import("./workspace.functions-C451L6VA.mjs")
	}
};
async function getServerFnById(id, access) {
	const serverFnInfo = manifest[id];
	if (!serverFnInfo) throw new Error("Server function info not found for " + id);
	const fnModule = serverFnInfo.module ??= await serverFnInfo.importer();
	if (!fnModule) throw new Error("Server function module not resolved for " + id);
	const action = fnModule[serverFnInfo.functionName];
	if (!action) throw new Error("Server function module export not resolved for serverFn ID: " + id);
	return action;
}
var TSS_FORMDATA_CONTEXT = "__TSS_CONTEXT";
var TSS_SERVER_FUNCTION = Symbol.for("TSS_SERVER_FUNCTION");
var TSS_SERVER_FUNCTION_FACTORY = Symbol.for("TSS_SERVER_FUNCTION_FACTORY");
var X_TSS_SERIALIZED = "x-tss-serialized";
var X_TSS_RAW_RESPONSE = "x-tss-raw";
/** Content-Type for multiplexed framed responses (RawStream support) */
var TSS_CONTENT_TYPE_FRAMED = "application/x-tss-framed";
/** Largest payload accepted by one framed-protocol record. */
var MAX_FRAME_PAYLOAD_SIZE = 16777216;
/** Largest number of raw streams accepted in one framed response. */
var MAX_FRAMED_STREAMS = 1024;
/** Full Content-Type header value with version parameter */
var TSS_CONTENT_TYPE_FRAMED_VERSIONED = `${TSS_CONTENT_TYPE_FRAMED}; v=1`;
var GLOBAL_STORAGE_KEY = Symbol.for("tanstack-start:start-storage-context");
var globalObj = globalThis;
if (!globalObj[GLOBAL_STORAGE_KEY]) globalObj[GLOBAL_STORAGE_KEY] = new AsyncLocalStorage();
var startStorage = globalObj[GLOBAL_STORAGE_KEY];
function runWithStartContext(context, fn) {
	return startStorage.run(context, fn);
}
function getStartContext(opts) {
	const context = startStorage.getStore();
	if (!context && opts?.throwIfNotFound !== false) throw new Error(`No Start context found in AsyncLocalStorage. Make sure you are using the function within the server runtime.`);
	return context;
}
var getStartOptions = () => getStartContext().startOptions;
/** Start's serialization adapters followed by `routerPlugins`. */
function getSerovalPlugins(routerPlugins) {
	return [...(getStartOptions()?.serializationAdapters)?.map(makeSerovalPlugin) ?? [], ...routerPlugins];
}
/**
* Binary frame protocol for multiplexing JSON and raw streams over HTTP.
*
* Frame format: [type:1][streamId:4][length:4][payload:length]
* - type: 1 byte - frame type (JSON, CHUNK, END, ERROR)
* - streamId: 4 bytes big-endian uint32 - stream identifier
* - length: 4 bytes big-endian uint32 - payload length
* - payload: variable length bytes
*/
/** Cached TextEncoder for frame encoding */
var textEncoder$1 = new TextEncoder();
/** Shared empty payload for END frames - avoids allocation per call */
var EMPTY_PAYLOAD = /* @__PURE__ */ new Uint8Array(0);
var MAX_ERROR_MESSAGE_CODE_UNITS = 4096;
/**
* Encodes a single frame with header and payload.
*/
function encodeFrame(type, streamId, payload) {
	if (payload.byteLength > 16777216) throw new RangeError(`Frame payload exceeds ${MAX_FRAME_PAYLOAD_SIZE} bytes`);
	const frame = new Uint8Array(9 + payload.length);
	frame[0] = type;
	frame[1] = streamId >>> 24 & 255;
	frame[2] = streamId >>> 16 & 255;
	frame[3] = streamId >>> 8 & 255;
	frame[4] = streamId & 255;
	frame[5] = payload.length >>> 24 & 255;
	frame[6] = payload.length >>> 16 & 255;
	frame[7] = payload.length >>> 8 & 255;
	frame[8] = payload.length & 255;
	frame.set(payload, 9);
	return frame;
}
/** Encodes an error message payload, truncated to a bounded length. */
function encodeErrorPayload(error) {
	const originalMessage = error instanceof Error ? error.message : String(error ?? "Unknown error");
	const message = originalMessage.length > MAX_ERROR_MESSAGE_CODE_UNITS ? `${originalMessage.slice(0, MAX_ERROR_MESSAGE_CODE_UNITS)}…` : originalMessage;
	return textEncoder$1.encode(message);
}
/**
* Creates a multiplexed ReadableStream from serialized response records.
*
* A record's JSON frame is admitted before any raw stream referenced by that
* record starts. Raw streams from admitted records are pumped concurrently.
* The caller bounds the stream count before records reach this function.
*/
function createMultiplexedStream(recordStream, options = {}) {
	let controller;
	let stopped = false;
	let activePumps = 0;
	let wakeDemand;
	let admission;
	const readers = /* @__PURE__ */ new Set();
	const pendingRawStreams = /* @__PURE__ */ new Set();
	const abortOutput = () => errorOutput(options.signal?.reason);
	const wakeAdmission = () => {
		const wake = wakeDemand;
		wakeDemand = void 0;
		wake?.();
	};
	const cancelReader = (reader, reason) => {
		reader.cancel(reason).catch(() => {});
	};
	const cancelStream = (stream, reason) => {
		stream.cancel(reason).catch(() => {});
	};
	const stop = (reason) => {
		if (stopped) return false;
		stopped = [reason];
		options.signal?.removeEventListener("abort", abortOutput);
		wakeAdmission();
		for (const reader of readers) cancelReader(reader, reason);
		for (const stream of pendingRawStreams) cancelStream(stream, reason);
		pendingRawStreams.clear();
		return true;
	};
	const errorOutput = (error) => {
		if (!stop(error)) return;
		try {
			controller.error(error);
		} catch {}
	};
	const waitForDemand = async () => {
		while (!stopped && (controller.desiredSize ?? 0) <= 0) await new Promise((resolve) => {
			wakeDemand = resolve;
		});
		return !stopped;
	};
	const admitFrame = (type, streamId, payload) => {
		if (stopped) return false;
		if (!admission && (controller.desiredSize ?? 0) > 0) {
			controller.enqueue(encodeFrame(type, streamId, payload));
			return true;
		}
		const runAdmission = async () => {
			if (!await waitForDemand()) return false;
			controller.enqueue(encodeFrame(type, streamId, payload));
			return true;
		};
		const result = admission ? admission.then(runAdmission) : runAdmission();
		const clearAdmission = () => {
			if (admission === tail) admission = void 0;
		};
		const tail = result.then(clearAdmission, clearAdmission);
		admission = tail;
		return result;
	};
	const maybeClose = () => {
		if (activePumps !== 0 || !stop()) return;
		try {
			controller.close();
		} catch {}
	};
	const startPump = (pump) => {
		activePumps++;
		pump().then(() => {
			activePumps--;
			maybeClose();
		}, (error) => {
			activePumps--;
			errorOutput(error);
		});
	};
	async function pumpRawStream(streamId, stream) {
		const reader = stream.getReader();
		readers.add(reader);
		try {
			while (!stopped) {
				const { done, value } = await reader.read();
				if (stopped) return;
				if (done) {
					const frameAdmission = admitFrame(2, streamId, EMPTY_PAYLOAD);
					if (frameAdmission !== true) await frameAdmission;
					return;
				}
				if (!(value instanceof Uint8Array)) throw new TypeError("RawStream chunks must be Uint8Array");
				let offset = 0;
				do {
					const chunk = value.byteLength <= 16777216 ? value : value.subarray(offset, offset + MAX_FRAME_PAYLOAD_SIZE);
					const frameAdmission = admitFrame(1, streamId, chunk);
					if (frameAdmission !== true && (frameAdmission === false || !await frameAdmission)) return;
					offset += MAX_FRAME_PAYLOAD_SIZE;
				} while (offset < value.byteLength);
			}
		} catch (error) {
			if (!stopped) {
				const frameAdmission = admitFrame(3, streamId, encodeErrorPayload(error));
				if (frameAdmission !== true) await frameAdmission;
			}
		} finally {
			readers.delete(reader);
			reader.releaseLock();
		}
	}
	async function pumpRecords() {
		const reader = recordStream.getReader();
		readers.add(reader);
		try {
			while (!stopped) {
				const { done, value } = await reader.read();
				if (stopped) {
					if (!done) for (const registration of value.rawStreams) cancelStream(registration.stream, stopped[0]);
					return;
				}
				if (done) return;
				for (const registration of value.rawStreams) pendingRawStreams.add(registration.stream);
				const frameAdmission = admitFrame(0, 0, value.json);
				if (frameAdmission !== true && (frameAdmission === false || !await frameAdmission)) return;
				for (const registration of value.rawStreams) {
					pendingRawStreams.delete(registration.stream);
					startPump(pumpRawStream.bind(void 0, registration.id, registration.stream));
				}
			}
		} catch (error) {
			if (!stopped) errorOutput(error);
		} finally {
			readers.delete(reader);
			reader.releaseLock();
		}
	}
	return new ReadableStream({
		start(ctrl) {
			controller = ctrl;
			if (options.signal?.aborted) {
				cancelStream(recordStream, options.signal.reason);
				errorOutput(options.signal.reason);
				return;
			}
			options.signal?.addEventListener("abort", abortOutput, { once: true });
			startPump(pumpRecords);
		},
		pull() {
			wakeAdmission();
		},
		cancel(reason) {
			if (stop(reason)) options.onCancel?.(reason);
		}
	});
}
var getStartContextServerOnly = getStartContext;
function isSafeKey(key) {
	return key !== "__proto__" && key !== "constructor" && key !== "prototype";
}
/**
* Merge target and source into a new null-proto object, filtering dangerous keys.
*/
function safeObjectMerge(target, source) {
	const result = Object.create(null);
	if (target) {
		const keys = Object.keys(target);
		for (let i = 0; i < keys.length; i++) {
			const key = keys[i];
			if (isSafeKey(key)) result[key] = target[key];
		}
	}
	if (source && typeof source === "object") {
		const keys = Object.keys(source);
		for (let i = 0; i < keys.length; i++) {
			const key = keys[i];
			if (isSafeKey(key)) result[key] = source[key];
		}
	}
	return result;
}
/**
* Create a null-prototype object, optionally copying from source.
*/
function createNullProtoObject(source) {
	return source ? safeObjectMerge(source, void 0) : Object.create(null);
}
var createServerFn = (options, __opts) => {
	const resolvedOptions = __opts || options || {};
	if (typeof resolvedOptions.method === "undefined") resolvedOptions.method = "GET";
	const res = {
		options: resolvedOptions,
		middleware: (middleware) => {
			const newMiddleware = [...resolvedOptions.middleware || []];
			middleware.forEach((item) => {
				if (TSS_SERVER_FUNCTION_FACTORY in item) {
					if (item.options.middleware) newMiddleware.push(...item.options.middleware);
				} else newMiddleware.push(item);
			});
			const res = createServerFn(void 0, {
				...resolvedOptions,
				middleware: newMiddleware
			});
			res[TSS_SERVER_FUNCTION_FACTORY] = true;
			return res;
		},
		validator: (validator) => {
			return createServerFn(void 0, {
				...resolvedOptions,
				validator
			});
		},
		handler: (...args) => {
			const [extractedFn, serverFn] = args;
			const newOptions = {
				...resolvedOptions,
				extractedFn,
				serverFn
			};
			const resolvedMiddleware = [...newOptions.middleware || [], serverFnBaseToMiddleware(newOptions)];
			extractedFn.method = resolvedOptions.method;
			return Object.assign(async (opts) => {
				const result = await executeMiddleware$1(resolvedMiddleware, "client", {
					...extractedFn,
					...newOptions,
					data: opts?.data,
					headers: opts?.headers,
					signal: opts?.signal,
					fetch: opts?.fetch,
					context: createNullProtoObject()
				});
				if ("error" in result) throw parseRedirect(result.error) ?? result.error;
				return result.result;
			}, {
				...extractedFn,
				method: resolvedOptions.method,
				__executeServer: (0, async (opts) => {
					const startContext = getStartContextServerOnly();
					const serverContextAfterGlobalMiddlewares = startContext.contextAfterGlobalMiddlewares;
					const ctx = {
						...extractedFn,
						data: opts.data,
						method: opts.method ?? resolvedOptions.method,
						serverFnMeta: extractedFn.serverFnMeta,
						context: safeObjectMerge(opts.context, serverContextAfterGlobalMiddlewares),
						request: startContext.request
					};
					const result = await executeMiddleware$1(resolvedMiddleware, "server", ctx);
					if ("error" in result) return { error: result.error };
					return result.sendContext === void 0 ? { result: result.result } : {
						result: result.result,
						context: result.sendContext
					};
				})
			});
		}
	};
	const fun = (options) => {
		return createServerFn(void 0, {
			...resolvedOptions,
			...options
		});
	};
	return Object.assign(fun, res);
};
function mergeOptionalSendContext(target, source) {
	return target === void 0 && source === void 0 ? void 0 : safeObjectMerge(target, source);
}
function mergeOptionalHeaders(target, source) {
	return target || source ? mergeHeaders(target, source) : void 0;
}
async function executeMiddleware$1(middlewares, env, opts) {
	const flattenedMiddlewares = flattenMiddlewares((getStartOptions()?.functionMiddleware || []).concat(middlewares), void 0, env === "server" ? new Set(getStartContextServerOnly({ throwIfNotFound: false })?.executedRequestMiddlewares) : void 0);
	let index = 0;
	const callNextMiddleware = async (callerCtx, userCtx) => {
		let ctx = callerCtx;
		if (userCtx !== void 0) {
			ctx = {
				...callerCtx,
				...userCtx
			};
			ctx.context = safeObjectMerge(callerCtx.context, userCtx.context);
			ctx.sendContext = mergeOptionalSendContext(callerCtx.sendContext, userCtx.sendContext);
			ctx.headers = mergeOptionalHeaders(callerCtx.headers, userCtx.headers);
			ctx._callSiteFetch = callerCtx._callSiteFetch;
			ctx.fetch = callerCtx._callSiteFetch ?? userCtx.fetch ?? callerCtx.fetch;
			ctx.result = userCtx.result !== void 0 ? userCtx.result : userCtx instanceof Response ? userCtx : callerCtx.result;
		}
		let result = ctx;
		while (index < flattenedMiddlewares.length) {
			const options = flattenedMiddlewares[index++].options;
			const validator = options.validator;
			if (validator && env === "server") ctx.data = await execValidator(validator, ctx.data);
			const middlewareFn = env === "client" ? options.client : options.server;
			if (middlewareFn) {
				result = await middlewareFn({
					...ctx,
					next: (nextCtx = {}) => callNextMiddleware(ctx, nextCtx)
				});
				if (result instanceof Response) {
					if (isRedirect(result)) throw result;
					result = {
						...ctx,
						result
					};
				} else if (!result) throw new Error("User middleware returned undefined. You must call next() or return a result in your middlewares.");
				break;
			}
		}
		if ("error" in result) throw result.error;
		return result;
	};
	const initialCtx = {
		...opts,
		headers: opts.headers || (env === "client" ? {} : void 0),
		sendContext: opts.sendContext,
		context: opts.context || createNullProtoObject(),
		_callSiteFetch: opts.fetch
	};
	if (initialCtx.sendContext !== void 0) initialCtx.sendContext ||= {};
	try {
		return await callNextMiddleware(initialCtx);
	} catch (error) {
		return {
			...initialCtx,
			error
		};
	}
}
function flattenMiddlewares(middlewares, maxDepth = 100, seen = /* @__PURE__ */ new Set()) {
	const flattened = [];
	const recurse = (middleware, depth) => {
		if (depth > maxDepth) throw new Error(`Middleware nesting depth exceeded maximum of ${maxDepth}. Check for circular references.`);
		middleware.forEach((m) => {
			if (m.options.middleware) recurse(m.options.middleware, depth + 1);
			if (!seen.has(m)) {
				seen.add(m);
				flattened.push(m);
			}
		});
	};
	recurse(middlewares, 0);
	return flattened;
}
async function execValidator(validator, input) {
	if (validator == null) return {};
	if ("~standard" in validator) {
		const result = await validator["~standard"].validate(input);
		if (result.issues) throw new Error(JSON.stringify(result.issues, void 0, 2));
		return result.value;
	}
	if ("parse" in validator) return validator.parse(input);
	if (typeof validator === "function") return validator(input);
	throw new Error("Invalid validator type!");
}
function serverFnBaseToMiddleware(options) {
	return {
		"~types": void 0,
		options: {
			validator: options.validator,
			client: async ({ next, sendContext, fetch, ...ctx }) => {
				const payload = {
					...ctx,
					context: sendContext,
					fetch
				};
				return next(await options.extractedFn?.(payload));
			},
			server: (0, async ({ next: _next, ...ctx }) => {
				const result = await options.serverFn?.(ctx);
				return {
					...ctx,
					result
				};
			})
		}
	};
}
var createMiddleware = (options, __opts) => {
	const resolvedOptions = {
		type: "request",
		...__opts || options
	};
	return {
		options: resolvedOptions,
		middleware: (middleware) => {
			return createMiddleware({}, Object.assign(resolvedOptions, { middleware }));
		},
		validator: (validator) => {
			return createMiddleware({}, Object.assign(resolvedOptions, { validator }));
		},
		client: (client) => {
			return createMiddleware({}, Object.assign(resolvedOptions, { client }));
		},
		server: (server) => {
			return createMiddleware({}, Object.assign(resolvedOptions, { server }));
		}
	};
};
var innerCreateCsrfMiddleware = (opts = {}) => {
	const continueRequest = (result, ctx) => {
		return isValidationResultAllowed(result, opts) ? ctx.next() : getFailureResponse(opts, ctx);
	};
	const validateRequest = (ctx) => {
		const result = validateCsrfRequest(opts, ctx);
		if (isPromise(result)) return result.then((result) => continueRequest(result, ctx));
		return continueRequest(result, ctx);
	};
	return createMiddleware().server((ctx) => {
		const csrfCtx = ctx;
		try {
			if (opts.filter) {
				const shouldValidate = opts.filter(csrfCtx);
				if (isPromise(shouldValidate)) return shouldValidate.then((shouldValidate) => shouldValidate ? validateRequest(csrfCtx) : ctx.next());
				if (!shouldValidate) return ctx.next();
			}
			return validateRequest(csrfCtx);
		} catch (error) {
			return Promise.reject(error);
		}
	});
};
var createCsrfMiddleware = innerCreateCsrfMiddleware;
function isValidationResultAllowed(result, opts) {
	return result === true || result === void 0 && opts.allowRequestsWithoutOriginCheck === true;
}
function validateCsrfRequest(opts, ctx) {
	const fetchSite = ctx.request.headers.get("Sec-Fetch-Site");
	if (fetchSite !== null) return matchValue(opts.secFetchSite ?? "same-origin", fetchSite, ctx);
	const origin = ctx.request.headers.get("Origin");
	if (origin !== null) {
		if (opts.origin) return matchValue(opts.origin, origin, ctx);
		return origin === new URL(ctx.request.url).origin;
	}
	const referer = ctx.request.headers.get("Referer");
	if (referer === null || opts.referer === false) return;
	if (typeof opts.referer === "function") return opts.referer(referer, ctx);
	if (opts.origin) {
		const refererOrigin = getOriginFromUrl(referer);
		return refererOrigin !== void 0 && matchValue(opts.origin, refererOrigin, ctx);
	}
	return isRefererSameOrigin(referer, new URL(ctx.request.url).origin);
}
function matchValue(matcher, value, ctx) {
	if (typeof matcher === "function") return matcher(value, ctx);
	if (Array.isArray(matcher)) return matcher.includes(value);
	return value === matcher;
}
function getOriginFromUrl(url) {
	try {
		return new URL(url).origin;
	} catch {
		return;
	}
}
function isRefererSameOrigin(referer, requestOrigin) {
	if (referer === requestOrigin) return true;
	if (!referer.startsWith(requestOrigin)) return false;
	if (referer.length === requestOrigin.length) return true;
	const code = referer.charCodeAt(requestOrigin.length);
	return code === 47 || code === 63 || code === 35;
}
function getFailureResponse(opts, ctx) {
	if (typeof opts.failureResponse === "function") return opts.failureResponse(ctx);
	return opts.failureResponse?.clone() ?? new Response("Forbidden", { status: 403 });
}
var SERIALIZED_JSON_HEADERS = /* @__PURE__ */ new Map([
	["content-type", "application/json"],
	[X_TSS_SERIALIZED, "true"],
	[X_TSS_RAW_RESPONSE, null],
	["location", null]
]);
var SERIALIZED_JSON_HEADER_INIT = new Headers({
	"content-type": "application/json",
	[X_TSS_SERIALIZED]: "true"
});
/** Completed bytes own no stream until the request pipeline accepts them. */
var DeferredResponse = class {
	constructor(body) {
		this.body = body;
	}
	createResponse(event) {
		return createFinalizedResponse(this.body, SERIALIZED_JSON_HEADER_INIT, SERIALIZED_JSON_HEADERS, event);
	}
};
var SERIALIZED_FRAMED_HEADERS = /* @__PURE__ */ new Map([
	["content-type", TSS_CONTENT_TYPE_FRAMED_VERSIONED],
	[X_TSS_SERIALIZED, "true"],
	[X_TSS_RAW_RESPONSE, null],
	["location", null]
]);
var NOT_FOUND_HEADERS = /* @__PURE__ */ new Map([
	["content-type", "application/json"],
	[X_TSS_SERIALIZED, null],
	[X_TSS_RAW_RESPONSE, null],
	["location", null]
]);
var RAW_RESPONSE_HEADERS = /* @__PURE__ */ new Map([[X_TSS_RAW_RESPONSE, "true"]]);
var THROWN_RESPONSE_HEADERS = /* @__PURE__ */ new Map([[X_TSS_RAW_RESPONSE, "thrown"]]);
var MAX_PAYLOAD_SIZE = 1e6;
var MAX_PENDING_SERIALIZATION_RECORDS = 1024;
var MAX_PENDING_SERIALIZATION_BYTES = 33554432;
var textEncoder = new TextEncoder();
function encodeSerializationRecord(value) {
	return textEncoder.encode(JSON.stringify(value));
}
function exceedsPendingSerializationLimit(record, recordCount, pendingBytes) {
	return recordCount >= MAX_PENDING_SERIALIZATION_RECORDS || pendingBytes + record.byteLength > MAX_PENDING_SERIALIZATION_BYTES;
}
function runSerializationCleanup(dispose) {
	try {
		dispose();
	} catch {}
}
function cancelRawStream(stream, reason) {
	stream.cancel(reason).catch(() => {});
}
/**
* Marks a Response thrown during a server-function request so the client
* rejects the call with it. Redirects keep their own protocol.
*/
function toThrownServerFnResponse(response) {
	return isRedirect(response) ? response : setProtectedResponseHeaders(response, THROWN_RESPONSE_HEADERS);
}
/**
* Builds the reply for a server-function request that failed outside the
* function, such as in request middleware. Like a failed call, it carries
* only the thrown value under an `error` key, so the client rethrows it.
*/
async function createServerFnErrorResponse(error, serovalPlugins) {
	if (isNotFound(error)) return isNotFoundResponse(error);
	const headers = getErrorHeaders(error) ?? new Headers();
	const { status, statusText } = resolveErrorResponseStatus(error);
	headers.set("Content-Type", "application/json");
	headers.set(X_TSS_SERIALIZED, "true");
	headers.delete(X_TSS_RAW_RESPONSE);
	headers.delete("location");
	const plugins = serovalPlugins ?? getSerovalPlugins(defaultSerovalDeserializerPlugins);
	let serializedError;
	try {
		serializedError = JSON.stringify(await toCrossJSONAsync({ error }, {
			refs: /* @__PURE__ */ new Map(),
			plugins
		}));
	} catch (serializationError) {
		serializedError = JSON.stringify(await toCrossJSONAsync({ error: serializationError }, {
			refs: /* @__PURE__ */ new Map(),
			plugins
		}));
	}
	const errorResponse = new Response(serializedError, {
		status,
		statusText,
		headers
	});
	protectResponseHeaders(errorResponse, SERIALIZED_JSON_HEADERS);
	return errorResponse;
}
var handleServerAction = async ({ request, serverFnId }) => {
	const methodUpper = request.method.toUpperCase();
	const action = await getServerFnById(serverFnId, { origin: "client" });
	if (action.method && methodUpper !== action.method) return new Response(`expected ${action.method} method. Got ${methodUpper}`, {
		status: 405,
		headers: { Allow: action.method }
	});
	const headers = request.headers;
	const isServerFn = headers.get("x-tsr-serverfn") === "true";
	let serovalPlugins;
	const getRequestSerovalPlugins = () => {
		return serovalPlugins ??= getSerovalPlugins(defaultSerovalDeserializerPlugins);
	};
	const contentType = headers.get("content-type");
	try {
		let res;
		if (contentType && (contentType.includes("multipart/form-data") || contentType.includes("application/x-www-form-urlencoded"))) {
			if (methodUpper === "GET") invariant();
			const formData = await request.formData();
			const serializedContext = formData.get(TSS_FORMDATA_CONTEXT);
			formData.delete(TSS_FORMDATA_CONTEXT);
			const params = {
				data: formData,
				method: methodUpper
			};
			if (typeof serializedContext === "string") try {
				const parsedContext = JSON.parse(serializedContext);
				const deserializedContext = fromJSON(parsedContext, { plugins: getRequestSerovalPlugins() });
				if (typeof deserializedContext === "object" && deserializedContext) params.context = deserializedContext;
			} catch (e) {}
			res = await action(params);
		} else {
			let json;
			if (methodUpper === "GET") {
				const payloadParam = getParsedRequestUrl(request).searchParams.get("payload");
				if (payloadParam && payloadParam.length > MAX_PAYLOAD_SIZE) throw new Error("Payload too large");
				json = payloadParam ? JSON.parse(payloadParam) : void 0;
			} else if (contentType?.includes("application/json")) json = await request.json();
			const payload = json === void 0 ? void 0 : fromJSON(json, { plugins: getRequestSerovalPlugins() });
			res = await action({
				data: payload?.data,
				context: payload?.context,
				method: methodUpper
			});
		}
		const failed = "error" in res;
		const unwrapped = failed ? res.error : res.result;
		if (!isServerFn && (unwrapped instanceof Response || unwrapped === null || typeof unwrapped !== "object")) return unwrapped;
		if (unwrapped instanceof Response) {
			if (failed) return toThrownServerFnResponse(unwrapped);
			if (isRedirect(unwrapped)) return unwrapped;
			return setProtectedResponseHeaders(unwrapped, RAW_RESPONSE_HEADERS);
		}
		return serializeResult(res, request, getRequestSerovalPlugins());
	} catch (error) {
		if (error instanceof Response) return error;
		return createServerFnErrorResponse(error, serovalPlugins);
	}
};
/**
* Serializes a server-function result. A result that Seroval completes
* synchronously without RawStreams becomes plain JSON; everything else is a
* framed response whose records and raw streams are multiplexed in order.
*/
function serializeResult(res, request, plugins) {
	const initialRecords = [];
	let initialBytes = 0;
	const pendingRawStreams = [];
	let done = false;
	let initialParsed = false;
	let serializationFailure;
	let disposeSerialization;
	let onParse = (value, initial) => {
		if (serializationFailure) return;
		initialParsed ||= initial;
		const record = encodeSerializationRecord(value);
		if (exceedsPendingSerializationLimit(record, initialRecords.length, initialBytes)) {
			serializationFailure = [/* @__PURE__ */ new Error("Server function serialization exceeded its pending output limit")];
			return;
		}
		initialRecords.push(record);
		initialBytes += record.byteLength;
	};
	let onDone = () => {
		if (initialParsed) done = true;
	};
	let onError = (error) => {
		serializationFailure ??= [error];
	};
	const rawStreamPlugin = createRawStreamRPCPlugin((id, stream) => {
		if (serializationFailure) {
			cancelRawStream(stream, serializationFailure[0]);
			return;
		}
		if (id > 1024) {
			const error = /* @__PURE__ */ new Error(`Too many raw streams in framed response (max ${MAX_FRAMED_STREAMS})`);
			cancelRawStream(stream, error);
			onError(error);
			return;
		}
		pendingRawStreams.push({
			id,
			stream
		});
	});
	const dispose = toCrossJSONStream(res, {
		refs: /* @__PURE__ */ new Map(),
		plugins: [rawStreamPlugin, ...plugins],
		onParse(value, initial) {
			onParse(value, initial);
		},
		onDone() {
			onDone();
		},
		onError: (error) => {
			onError(error);
		}
	});
	if (serializationFailure) {
		runSerializationCleanup(dispose);
		for (const registration of pendingRawStreams) cancelRawStream(registration.stream, serializationFailure[0]);
		throw serializationFailure[0];
	}
	if (!done) disposeSerialization = dispose;
	if (done && pendingRawStreams.length === 0 && initialRecords.length === 1) return new DeferredResponse(initialRecords[0]);
	if (done && initialRecords.length === 1) {
		const json = initialRecords[0];
		if (json.byteLength > 16777216) {
			const error = /* @__PURE__ */ new Error("Server function serialization exceeded its pending output limit");
			for (const registration of pendingRawStreams) cancelRawStream(registration.stream, error);
			throw error;
		}
		const rawStreams = pendingRawStreams.splice(0);
		initialRecords.length = 0;
		return createFramedResponse(new ReadableStream({
			start(controller) {
				controller.enqueue({
					json,
					rawStreams
				});
				controller.close();
			},
			cancel(reason) {
				for (const registration of rawStreams) cancelRawStream(registration.stream, reason);
			}
		}), { signal: request.signal });
	}
	const { readable, writable } = new TransformStream();
	const writer = writable.getWriter();
	const recordAbortController = new AbortController();
	let pendingBytes = 0;
	const pendingRecords = /* @__PURE__ */ new Set();
	const abortRecordStream = (error) => {
		if (serializationFailure) return;
		serializationFailure = [error];
		const disposeCurrentSerialization = disposeSerialization;
		disposeSerialization = void 0;
		for (const registration of pendingRawStreams.splice(0)) cancelRawStream(registration.stream, error);
		for (const record of pendingRecords) for (const registration of record.rawStreams) cancelRawStream(registration.stream, error);
		pendingRecords.clear();
		recordAbortController.abort(error);
		writer.abort(error).catch(() => {});
		if (disposeCurrentSerialization) runSerializationCleanup(disposeCurrentSerialization);
	};
	const writeRecord = (json, rawStreams) => {
		if (serializationFailure) {
			for (const registration of rawStreams) cancelRawStream(registration.stream, serializationFailure[0]);
			return false;
		}
		if (json.byteLength > 16777216 || exceedsPendingSerializationLimit(json, pendingRecords.size, pendingBytes)) {
			const error = /* @__PURE__ */ new Error("Server function serialization exceeded its pending output limit");
			for (const registration of rawStreams) cancelRawStream(registration.stream, error);
			onError(error);
			return false;
		}
		pendingBytes += json.byteLength;
		const record = {
			json,
			rawStreams
		};
		pendingRecords.add(record);
		writer.write(record).then(() => {
			pendingRecords.delete(record);
			pendingBytes -= json.byteLength;
		}, (error) => {
			const stillOwned = pendingRecords.delete(record);
			pendingBytes -= json.byteLength;
			if (stillOwned) for (const registration of rawStreams) cancelRawStream(registration.stream, error);
		});
		return true;
	};
	onParse = (value) => {
		if (serializationFailure) return;
		writeRecord(encodeSerializationRecord(value), pendingRawStreams.splice(0));
	};
	onDone = () => {
		if (serializationFailure) return;
		disposeSerialization = void 0;
		writer.close().catch(() => {});
	};
	onError = (error) => {
		abortRecordStream(error);
	};
	const initialRawStreams = pendingRawStreams.splice(0);
	for (let index = 0; index < initialRecords.length; index++) {
		const isLast = index === initialRecords.length - 1;
		if (!writeRecord(initialRecords[index], isLast ? initialRawStreams : [])) {
			if (!isLast) for (const registration of initialRawStreams) cancelRawStream(registration.stream, serializationFailure[0]);
			initialRecords.length = 0;
			throw serializationFailure[0];
		}
	}
	initialRecords.length = 0;
	if (done) onDone();
	writer.closed.catch((error) => {
		abortRecordStream(error);
	});
	return createFramedResponse(readable, {
		signal: AbortSignal.any([recordAbortController.signal, request.signal]),
		onCancel: abortRecordStream
	});
}
function createFramedResponse(records, options) {
	const multiplexedStream = createMultiplexedStream(records, options);
	const { status, statusText } = getSerializedResponseState();
	try {
		const response = new Response(multiplexedStream, {
			status,
			statusText,
			headers: {
				"Content-Type": TSS_CONTENT_TYPE_FRAMED_VERSIONED,
				[X_TSS_SERIALIZED]: "true"
			}
		});
		protectResponseHeaders(response, SERIALIZED_FRAMED_HEADERS);
		return response;
	} catch (error) {
		cancelRawStream(multiplexedStream, error);
		throw error;
	}
}
function isNotFoundResponse(error) {
	const { headers, ...rest } = error;
	let responseHeaders;
	if (headers) {
		const copiedHeaders = new Headers(headers);
		copiedHeaders.set("Content-Type", "application/json");
		copiedHeaders.delete(X_TSS_SERIALIZED);
		copiedHeaders.delete(X_TSS_RAW_RESPONSE);
		copiedHeaders.delete("location");
		responseHeaders = copiedHeaders;
	} else responseHeaders = { "Content-Type": "application/json" };
	const response = new Response(JSON.stringify(rest), {
		status: 404,
		headers: responseHeaders
	});
	protectResponseHeaders(response, NOT_FOUND_HEADERS);
	return response;
}
var LINK_PARAM_TOKEN_RE = /^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/;
var PRELOAD_AS_VALUES = /* @__PURE__ */ new Set([
	"fetch",
	"font",
	"image",
	"script",
	"style",
	"track"
]);
function buildLinkParam(name, value) {
	if (value === void 0) return name;
	if (LINK_PARAM_TOKEN_RE.test(value)) return `${name}=${value}`;
	return `${name}=${JSON.stringify(value)}`;
}
function serializeEarlyHint(hint) {
	const parts = [`<${hint.href}>`, buildLinkParam("rel", hint.rel)];
	if (hint.as) parts.push(buildLinkParam("as", hint.as));
	if (hint.crossOrigin !== void 0) parts.push(buildLinkParam("crossorigin", hint.crossOrigin || void 0));
	if (hint.type) parts.push(buildLinkParam("type", hint.type));
	if (hint.integrity) parts.push(buildLinkParam("integrity", hint.integrity));
	if (hint.referrerPolicy) parts.push(buildLinkParam("referrerpolicy", hint.referrerPolicy));
	if (hint.fetchPriority) parts.push(buildLinkParam("fetchpriority", hint.fetchPriority));
	return parts.join("; ");
}
function getStringAttr(attrs, name, fallbackName) {
	const value = attrs?.[name] ?? (fallbackName ? attrs?.[fallbackName] : void 0);
	return typeof value === "string" ? value : void 0;
}
function getPreloadAs(attrs) {
	const as = getStringAttr(attrs, "as");
	return as && PRELOAD_AS_VALUES.has(as) ? as : void 0;
}
function addEarlyHintFetchAttrs(hint, attrs) {
	const crossOrigin = getStringAttr(attrs, "crossOrigin", "crossorigin");
	const type = getStringAttr(attrs, "type");
	const integrity = getStringAttr(attrs, "integrity");
	const referrerPolicy = getStringAttr(attrs, "referrerPolicy", "referrerpolicy");
	const fetchPriority = getStringAttr(attrs, "fetchPriority", "fetchpriority");
	if (crossOrigin !== void 0) hint.crossOrigin = crossOrigin;
	if (type) hint.type = type;
	if (integrity) hint.integrity = integrity;
	if (referrerPolicy) hint.referrerPolicy = referrerPolicy;
	if (fetchPriority) hint.fetchPriority = fetchPriority;
}
function linkAttrsToEarlyHint(attrs) {
	const href = getStringAttr(attrs, "href");
	const rel = getStringAttr(attrs, "rel");
	if (!href || !rel) return void 0;
	const relTokens = rel.split(/\s+/);
	let hintRel;
	let hintAs;
	if (relTokens.includes("modulepreload")) {
		hintRel = "modulepreload";
		hintAs = "script";
	} else if (relTokens.includes("stylesheet")) {
		hintRel = "preload";
		hintAs = "style";
	} else if (relTokens.includes("preload")) {
		hintAs = getPreloadAs(attrs);
		if (!hintAs) return void 0;
		hintRel = "preload";
	} else if (relTokens.includes("preconnect")) {
		hintRel = "preconnect";
		hintAs = void 0;
	} else if (relTokens.includes("dns-prefetch")) {
		hintRel = "dns-prefetch";
		hintAs = void 0;
	}
	if (!hintRel) return void 0;
	const hint = {
		href,
		rel: hintRel
	};
	if (hintAs) hint.as = hintAs;
	addEarlyHintFetchAttrs(hint, attrs);
	return hint;
}
function collectStaticHintsFromManifest(manifest, matchedRoutes) {
	const hints = [];
	for (const route of matchedRoutes) {
		const routeManifest = manifest.routes[route.id];
		if (!routeManifest) continue;
		for (const link of routeManifest.preloads ?? []) {
			const attrs = getScriptPreloadAttrs(manifest, link);
			const hint = {
				href: attrs.href,
				rel: attrs.rel,
				as: "script"
			};
			addEarlyHintFetchAttrs(hint, attrs);
			hints.push(hint);
		}
		for (const link of routeManifest.css ?? []) {
			const stylesheetHref = getStylesheetHref(link);
			if (manifest.inlineCss?.styles[stylesheetHref] !== void 0) continue;
			const resolvedLink = resolveManifestCssLink(link);
			const hint = {
				href: stylesheetHref,
				rel: "preload",
				as: "style"
			};
			if (resolvedLink.crossOrigin !== void 0) hint.crossOrigin = resolvedLink.crossOrigin;
			hints.push(hint);
		}
	}
	return hints;
}
function collectDynamicHintsFromMatches(matches) {
	const hints = [];
	for (const match of matches) {
		const links = match.links;
		if (!Array.isArray(links)) continue;
		for (const link of links) {
			const hint = linkAttrsToEarlyHint(link);
			if (hint) hints.push(hint);
		}
	}
	return hints;
}
function createEarlyHintsEvent(opts) {
	const nextHints = [];
	const nextLinks = [];
	for (const hint of opts.hints) {
		const link = serializeEarlyHint(hint);
		if (opts.sentLinks.has(link)) continue;
		opts.sentLinks.add(link);
		opts.sentHints.push(hint);
		nextHints.push(hint);
		nextLinks.push(link);
	}
	if (!nextHints.length && opts.phase !== "dynamic") return void 0;
	return {
		phase: opts.phase,
		hints: nextHints,
		links: nextLinks,
		allHints: opts.sentHints.slice(),
		allLinks: Array.from(opts.sentLinks)
	};
}
function createResponseLinkHeaderEntries(opts) {
	for (const hint of opts.hints) {
		const link = serializeEarlyHint(hint);
		if (opts.sentLinks.has(link)) continue;
		opts.sentLinks.add(link);
		opts.entries.push({
			phase: opts.phase,
			hint,
			link
		});
	}
}
function getResponseLinkHeaderEntries(opts) {
	if (!opts.filter) return opts.entries.map((entry) => entry.link);
	try {
		const links = [];
		for (const entry of opts.entries) if (opts.filter(entry)) links.push(entry.link);
		return links;
	} catch (err) {
		console.error("Error filtering response Link headers:", err);
		return [];
	}
}
function notifyEarlyHints(phase, event, onEarlyHints) {
	try {
		const result = onEarlyHints(event);
		if (result) Promise.resolve(result).catch((err) => {
			console.error(`Error sending ${phase} early hints:`, err);
		});
	} catch (err) {
		console.error(`Error sending ${phase} early hints:`, err);
	}
}
function getResponseLinkHeaderFilter(responseLinkHeader) {
	if (typeof responseLinkHeader !== "object") return;
	return responseLinkHeader.filter;
}
function appendResponseLinkHeaders(opts) {
	for (const link of getResponseLinkHeaderEntries(opts)) opts.responseHeaders.append("Link", link);
}
function collectResponseLinkHeaderEntries(opts) {
	for (let index = 0; index < opts.event.hints.length; index++) opts.entries.push({
		phase: opts.phase,
		hint: opts.event.hints[index],
		link: opts.event.links[index]
	});
}
function collectEarlyHintsPhase(opts) {
	const event = opts.onEarlyHints ? createEarlyHintsEvent({
		phase: opts.phase,
		hints: opts.hints,
		sentLinks: opts.sentLinks,
		sentHints: opts.sentHints
	}) : void 0;
	if (event) notifyEarlyHints(opts.phase, event, opts.onEarlyHints);
	if (!opts.responseLinkHeaderEntries) return;
	if (event) {
		collectResponseLinkHeaderEntries({
			phase: opts.phase,
			event,
			entries: opts.responseLinkHeaderEntries
		});
		return;
	}
	createResponseLinkHeaderEntries({
		phase: opts.phase,
		hints: opts.hints,
		sentLinks: opts.sentLinks,
		entries: opts.responseLinkHeaderEntries
	});
}
function createEarlyHintsCollector(opts) {
	if (!opts?.onEarlyHints && !opts?.responseLinkHeader) return;
	const sentLinks = /* @__PURE__ */ new Set();
	const sentHints = opts.onEarlyHints ? new Array() : void 0;
	const responseLinkHeaderEntries = opts.responseLinkHeader ? new Array() : void 0;
	const responseLinkHeaderFilter = getResponseLinkHeaderFilter(opts.responseLinkHeader);
	return {
		collectStatic: ({ manifest, matchedRoutes }) => {
			if (!matchedRoutes?.length) return;
			collectEarlyHintsPhase({
				phase: "static",
				hints: collectStaticHintsFromManifest(manifest, matchedRoutes),
				sentLinks,
				sentHints,
				onEarlyHints: opts.onEarlyHints,
				responseLinkHeaderEntries
			});
		},
		collectDynamic: (matches) => {
			collectEarlyHintsPhase({
				phase: "dynamic",
				hints: collectDynamicHintsFromMatches(matches),
				sentLinks,
				sentHints,
				onEarlyHints: opts.onEarlyHints,
				responseLinkHeaderEntries
			});
		},
		appendResponseHeaders: (headers) => {
			if (!responseLinkHeaderEntries?.length) return;
			appendResponseLinkHeaders({
				responseHeaders: headers,
				entries: responseLinkHeaderEntries,
				filter: responseLinkHeaderFilter
			});
		}
	};
}
function normalizeTransformAssetResult(result) {
	if (typeof result === "string") return { href: result };
	return result;
}
function escapeCssString(value) {
	return value.replace(/\\/g, "\\\\").replace(/"/g, "\\\"").replace(/\n/g, "\\a ").replace(/\r/g, "\\d ").replace(/\f/g, "\\c ");
}
async function transformInlineCssTemplate(options) {
	const { strings, urls } = options.template;
	if (strings.length !== urls.length + 1) throw new Error(`TanStack Start inlineCss template for ${options.stylesheetHref} is invalid`);
	let css = strings[0];
	for (let index = 0; index < urls.length; index++) {
		const transformed = normalizeTransformAssetResult(await options.transformFn({
			kind: "css-url",
			url: urls[index],
			stylesheetHref: options.stylesheetHref
		}));
		css += escapeCssString(transformed.href) + strings[index + 1];
	}
	return css;
}
async function transformInlineCssStyles(inlineCss, transformFn) {
	const transformedStyles = {};
	const transformedEntries = await Promise.all(Object.entries(inlineCss.styles).map(async ([stylesheetHref, css]) => {
		const template = inlineCss.templates?.[stylesheetHref];
		return [stylesheetHref, template ? await transformInlineCssTemplate({
			stylesheetHref,
			template,
			transformFn
		}) : css];
	}));
	for (const [stylesheetHref, css] of transformedEntries) transformedStyles[stylesheetHref] = css;
	return {
		styles: transformedStyles,
		...inlineCss.templates ? { templates: inlineCss.templates } : {}
	};
}
function resolveTransformAssetsCrossOrigin(config, kind) {
	if (!config) return void 0;
	if (typeof config === "string") return config;
	return config[kind];
}
function isObjectShorthand(transform) {
	return "prefix" in transform;
}
function resolveTransformAssetsConfig(transform) {
	if (typeof transform === "string") {
		const prefix = transform;
		return {
			type: "transform",
			transformFn: ({ url }) => ({ href: `${prefix}${url}` }),
			cache: true
		};
	}
	if (typeof transform === "function") return {
		type: "transform",
		transformFn: transform,
		cache: true
	};
	if (isObjectShorthand(transform)) {
		const { prefix, crossOrigin } = transform;
		return {
			type: "transform",
			transformFn: ({ url, kind }) => {
				const href = `${prefix}${url}`;
				if (kind === "css-url") return { href };
				const co = resolveTransformAssetsCrossOrigin(crossOrigin, kind);
				return co ? {
					href,
					crossOrigin: co
				} : { href };
			},
			cache: true
		};
	}
	if ("createTransform" in transform && transform.createTransform) return {
		type: "createTransform",
		createTransform: transform.createTransform,
		cache: transform.cache !== false
	};
	return {
		type: "transform",
		transformFn: typeof transform.transform === "string" ? (({ url }) => ({ href: `${transform.transform}${url}` })) : transform.transform,
		cache: transform.cache !== false
	};
}
function assignManifestLink(link, next) {
	if (typeof link === "string") return next.crossOrigin ? next : next.href;
	const nextLink = {
		...link,
		href: next.href
	};
	if (next.crossOrigin) nextLink.crossOrigin = next.crossOrigin;
	else delete nextLink.crossOrigin;
	return nextLink;
}
async function transformManifestAssets(source, transformFn, _opts) {
	const manifest = structuredClone(source);
	const inlineCssEnabled = _opts?.inlineCss !== false;
	const scriptTransforms = /* @__PURE__ */ new Map();
	const transformScript = (url) => {
		const cached = scriptTransforms.get(url);
		if (cached) return cached;
		const transformed = Promise.resolve(transformFn({
			url,
			kind: "script"
		})).then(normalizeTransformAssetResult);
		scriptTransforms.set(url, transformed);
		return transformed;
	};
	if (!inlineCssEnabled) delete manifest.inlineCss;
	else if (manifest.inlineCss) manifest.inlineCss = await transformInlineCssStyles(manifest.inlineCss, transformFn);
	for (const route of Object.values(manifest.routes)) {
		if (route.preloads?.length) route.preloads = await Promise.all(route.preloads.map(async (link) => {
			const resolved = resolveManifestAssetLink(link);
			const result = await transformScript(resolved.href);
			return assignManifestLink(link, {
				href: result.href,
				crossOrigin: result.crossOrigin
			});
		}));
		if (route.css?.length && !manifest.inlineCss) route.css = await Promise.all(route.css.map(async (link) => {
			const result = normalizeTransformAssetResult(await transformFn({
				url: resolveManifestCssLink(link).href,
				kind: "stylesheet"
			}));
			return assignManifestLink(link, {
				href: result.href,
				crossOrigin: result.crossOrigin
			});
		}));
		if (route.scripts?.length) for (const script of route.scripts) {
			const src = script.attrs?.src;
			if (typeof src !== "string") continue;
			const result = await transformScript(src);
			script.attrs = {
				...script.attrs,
				src: result.href
			};
			if (result.crossOrigin) script.attrs.crossOrigin = result.crossOrigin;
			else delete script.attrs.crossOrigin;
		}
	}
	return manifest;
}
/**
* Builds a final ServerManifest without URL transforms. Used when no
* transformAssets option is provided.
*
* Returns a new manifest object so the cached base manifest is never mutated.
*/
function buildManifest(source, opts) {
	return {
		...source.scriptFormat ? { scriptFormat: source.scriptFormat } : {},
		...opts?.inlineCss !== false && source.inlineCss ? { inlineCss: structuredClone(source.inlineCss) } : {},
		routes: { ...source.routes }
	};
}
/**
* The inline-CSS choice that needs no handler callback: a request override
* wins, then a static handler option, then the default. Undefined when a
* handler callback has to decide.
*/
function getStaticInlineCss(requestInlineCss, handlerInlineCss) {
	if (requestInlineCss !== void 0) return requestInlineCss;
	if (typeof handlerInlineCss === "function") return;
	return handlerInlineCss ?? true;
}
async function resolveInlineCssForRequest(opts) {
	const inlineCss = getStaticInlineCss(opts.requestInlineCss, opts.handlerInlineCss);
	if (inlineCss !== void 0) return inlineCss;
	return await opts.handlerInlineCss({ request: opts.request });
}
function createCachedBaseManifestLoader(loadBaseManifest) {
	let baseManifestPromise;
	return () => {
		if (!baseManifestPromise) baseManifestPromise = loadBaseManifest().catch((error) => {
			baseManifestPromise = void 0;
			throw error;
		});
		return baseManifestPromise;
	};
}
function createFinalManifestTransformResolver(transformAssets, opts) {
	const transformConfig = transformAssets !== void 0 ? resolveTransformAssetsConfig(transformAssets) : void 0;
	const cache = transformConfig ? transformConfig.cache : true;
	const warmup = !!transformAssets && typeof transformAssets === "object" && "warmup" in transformAssets && transformAssets.warmup === true;
	let cachedCreateTransformPromise;
	const clearCachedCreateTransform = () => {
		cachedCreateTransformPromise = void 0;
	};
	return {
		cache,
		warmup,
		clearCachedCreateTransform,
		getTransformFn: async (ctx) => {
			if (!transformConfig) return void 0;
			if (transformConfig.type !== "createTransform") return transformConfig.transformFn;
			if (!cache || !opts.cacheCreateTransform) return transformConfig.createTransform(ctx);
			if (!cachedCreateTransformPromise) cachedCreateTransformPromise = Promise.resolve(transformConfig.createTransform(ctx)).catch((error) => {
				clearCachedCreateTransform();
				throw error;
			});
			return cachedCreateTransformPromise;
		}
	};
}
function createFinalManifestResolver(opts) {
	const finalManifestCache = /* @__PURE__ */ new Map();
	const transformResolver = createFinalManifestTransformResolver(opts.transformAssets, { cacheCreateTransform: opts.cacheCreateTransform });
	const handlerDefaultInlineCss = getStaticInlineCss(void 0, opts.inlineCss);
	const getRequestManifestOptions = async (requestOpts) => {
		const transformFn = await transformResolver.getTransformFn({
			warmup: false,
			request: requestOpts.request
		});
		const inlineCss = await resolveInlineCssForRequest({
			request: requestOpts.request,
			handlerInlineCss: opts.inlineCss,
			requestInlineCss: requestOpts.requestInlineCss
		});
		return {
			getBaseManifest: requestOpts.getBaseManifest,
			transformFn,
			cache: transformResolver.cache,
			inlineCss
		};
	};
	const resolveRequest = async (requestOpts, cache) => {
		return resolveFinalManifest({
			...await getRequestManifestOptions(requestOpts),
			finalManifestCache: cache
		});
	};
	return {
		warmup: ({ getBaseManifest }) => warmupFinalManifest({
			enabled: transformResolver.warmup,
			handlerDefaultInlineCss,
			cache: transformResolver.cache,
			finalManifestCache,
			getBaseManifest,
			getTransformFn: () => transformResolver.getTransformFn({ warmup: true }),
			onError: transformResolver.clearCachedCreateTransform
		}),
		resolveCached: (requestOpts) => {
			const inlineCss = getStaticInlineCss(requestOpts.requestInlineCss, opts.inlineCss);
			if (transformResolver.cache && inlineCss !== void 0) {
				const cached = finalManifestCache.get(getFinalManifestCacheKey(inlineCss));
				if (cached) return cached;
			}
			return resolveRequest(requestOpts, finalManifestCache);
		},
		resolveUncached: (requestOpts) => resolveRequest(requestOpts, void 0)
	};
}
function getFinalManifestCacheKey(inlineCss) {
	return inlineCss ? "inline-css" : "linked-css";
}
function cacheFinalManifestPromise(finalManifestCache, cacheKey, promise) {
	const cachedPromise = promise.then((manifest) => {
		if (finalManifestCache.get(cacheKey) === cachedPromise) finalManifestCache.set(cacheKey, manifest);
		return manifest;
	}, (error) => {
		if (finalManifestCache.get(cacheKey) === cachedPromise) finalManifestCache.delete(cacheKey);
		throw error;
	});
	finalManifestCache.set(cacheKey, cachedPromise);
	return cachedPromise;
}
function getOrCreateCachedFinalManifest(finalManifestCache, cacheKey, computeFinalManifest) {
	const cached = finalManifestCache.get(cacheKey);
	if (cached) return cached;
	return cacheFinalManifestPromise(finalManifestCache, cacheKey, Promise.resolve().then(computeFinalManifest));
}
async function buildFinalManifest(opts) {
	return opts.transformFn ? await transformManifestAssets(opts.base, opts.transformFn, { inlineCss: opts.inlineCss }) : buildManifest(opts.base, { inlineCss: opts.inlineCss });
}
async function resolveFinalManifest(opts) {
	const computeFinalManifest = async () => {
		return buildFinalManifest({
			base: await opts.getBaseManifest(),
			transformFn: opts.transformFn,
			inlineCss: opts.inlineCss
		});
	};
	if (opts.finalManifestCache && (!opts.transformFn || opts.cache)) return getOrCreateCachedFinalManifest(opts.finalManifestCache, getFinalManifestCacheKey(opts.inlineCss), computeFinalManifest);
	return computeFinalManifest();
}
function warmupFinalManifest(opts) {
	if (!opts.enabled || opts.handlerDefaultInlineCss === void 0 || !opts.cache) return;
	const inlineCss = opts.handlerDefaultInlineCss;
	const warmupPromise = cacheFinalManifestPromise(opts.finalManifestCache, getFinalManifestCacheKey(inlineCss), Promise.resolve().then(async () => {
		const [base, transformFn] = await Promise.all([opts.getBaseManifest(), opts.getTransformFn()]);
		return buildFinalManifest({
			base,
			transformFn,
			inlineCss
		});
	}));
	if (opts.onError) warmupPromise.catch(opts.onError);
	return warmupPromise;
}
var HEADERS = { TSS_SHELL: "X-TSS_SHELL" };
var ServerFunctionSerializationAdapter = createSerializationAdapter({
	key: "$TSS/serverfn",
	test: (v) => {
		if (typeof v !== "function") return false;
		if (!(TSS_SERVER_FUNCTION in v)) return false;
		return !!v[TSS_SERVER_FUNCTION];
	},
	toSerializable: ({ serverFnMeta }) => ({ functionId: serverFnMeta.id }),
	fromSerializable: ({ functionId }) => {
		const fn = async (opts, signal) => {
			const serverFn = await getServerFnById(functionId, { origin: "client" });
			const result = await serverFn({
				data: opts?.data,
				context: opts?.context,
				method: serverFn.method ?? "GET"
			}, signal);
			if ("error" in result) throw result.error;
			return result.result;
		};
		return fn;
	}
});
function getStartResponseHeaders(router) {
	const headers = new Headers({ "content-type": "text/html; charset=utf-8" });
	const matches = _getRenderedMatches(router.stores.matches.get());
	return matches.some((match) => match.headers) ? mergeHeaders(headers, ...matches.map((match) => match.headers)) : headers;
}
var cachedEntries;
var defaultCsrfMiddleware = createCsrfMiddleware({ filter: (ctx) => ctx.handlerType === "serverFn" });
var getCachedBaseManifest = createCachedBaseManifestLoader(() => getStartManifest());
var getProdBaseManifest = () => getCachedBaseManifest();
var getBaseManifest = getProdBaseManifest;
var createEarlyHintsForRequest = createEarlyHintsCollector;
async function loadEntries() {
	const [routerEntry, startEntry, pluginAdapters] = await Promise.all([
		import("./router-BWKJnLOW.mjs").then((n) => n.router_exports),
		import("./start-COmmreO7.mjs"),
		import("./empty-plugin-adapters-CeyhLWeJ.mjs")
	]);
	return {
		routerEntry,
		startEntry,
		pluginAdapters
	};
}
function getEntries() {
	if (!cachedEntries) cachedEntries = loadEntries().then((entries) => {
		cachedEntries = entries;
		return entries;
	});
	return cachedEntries;
}
var ROUTER_BASEPATH = "/";
var SERVER_FN_BASE = "/_serverFn/";
var IS_PRERENDERING = process.env.TSS_PRERENDERING === "true";
var IS_SHELL_ENV = process.env.TSS_SHELL === "true";
var IS_DEV = false;
var ERR_NO_RESPONSE = IS_DEV ? `It looks like you forgot to return a response from your server route handler. If you want to defer to the app router, make sure to have a component set in this route.` : "Internal Server Error";
var ERR_NO_DEFER = IS_DEV ? `You cannot defer to the app router if there is no component defined on this route.` : "Internal Server Error";
function throwRouteHandlerError() {
	throw new Error(ERR_NO_RESPONSE);
}
function throwIfMayNotDefer() {
	throw new Error(ERR_NO_DEFER);
}
function getResponseFromResult(result) {
	return isSsrResponse(result) || result instanceof Response ? result : result?.response;
}
function disposeResponseResult(result, reason) {
	const response = getResponseFromResult(result);
	if (isSsrResponse(response) || response instanceof Response) disposeSsrResponse(response, reason);
}
/**
* A new body continues the owned one when it is the same stream, or when the
* owned body is already being read, as by a pipe, a tee, or a `Response` that
* copies a body by reading it (Bun, or a wrapped global `Response`). Start
* cannot tell such a reader from one that stops early, so it disposes only an
* unread body. A stream whose reader stops early ends with the request's abort
* or the SSR stream's lifetime limit.
*/
function inheritsResponseOwnership(ownership, body) {
	const ownedBody = ownership.response.body;
	return body === ownedBody || ownedBody.locked;
}
function disposeResponseOwnership(ownership, reason) {
	const { response, sourceBody, streamResponse } = ownership;
	streamResponse?.dispose(reason);
	if (!streamResponse || response.body !== sourceBody) response.body.cancel(reason).catch(() => {});
}
function getOwnedResponse(ownership) {
	const { response, sourceBody, streamResponse } = ownership;
	if (!streamResponse) return response;
	if (streamResponse.response === response && response.body === sourceBody) return streamResponse;
	if (response.body === sourceBody) return {
		...streamResponse,
		response
	};
	return {
		...streamResponse,
		response,
		dispose(reason) {
			disposeResponseOwnership(ownership, reason);
		}
	};
}
function createLateResponseDisposer(signal) {
	return (result) => disposeResponseResult(result, signal.reason);
}
/**
* Compose middleware around a terminal response handler. With no middleware
* the terminal runs directly.
*/
async function executeMiddleware(middlewares, terminal, ctx, signal, event, terminalNext) {
	let index = -1;
	let responseOwnership;
	let returnedDepth = 1e400;
	const disposeAbandonedResult = createLateResponseDisposer(signal);
	const adoptResponse = (exposed, streamResponse) => {
		const current = responseOwnership;
		const body = exposed instanceof Response ? exposed.body : null;
		const response = exposed;
		if (streamResponse && !body && streamResponse !== current?.streamResponse) streamResponse.dispose("Response body dropped by Start reconciliation");
		if (current && current.response === exposed) current.streamResponse ??= streamResponse;
		else if (current && body && inheritsResponseOwnership(current, body)) {
			if (body === current.response.body) transferResponseProtocol(current.response, response);
			current.response = response;
			current.streamResponse ??= streamResponse;
		} else {
			if (current) {
				responseOwnership = void 0;
				disposeResponseOwnership(current, "middleware response replaced");
			}
			responseOwnership = body ? {
				response,
				sourceBody: body,
				streamResponse
			} : void 0;
		}
		ctx.response = exposed;
	};
	const disposeCurrentBody = (reason) => {
		const current = responseOwnership;
		responseOwnership = void 0;
		if (current) disposeResponseOwnership(current, reason);
	};
	const setResponse = (response, caller) => {
		const owned = response !== void 0 && response === responseOwnership?.response;
		const ssrResponse = !owned && isSsrResponse(response) ? response : void 0;
		const exposed = ssrResponse ? ssrResponse.response : response;
		if (returnedDepth <= caller) {
			if (exposed !== ctx.response) disposeResponseResult(response, "late middleware response");
			return;
		}
		if (!owned) adoptResponse(exposed, ssrResponse?.serverSsrCleanup === "stream" ? ssrResponse : void 0);
		if (exposed instanceof Response) {
			const reconciled = reconcileResponse(exposed, event, disposeCurrentBody);
			if (reconciled !== exposed) adoptRebuilt(exposed, reconciled);
		}
	};
	const adoptRebuilt = (exposed, rebuilt) => {
		const current = responseOwnership;
		if (current?.response === exposed && rebuilt.body) {
			current.response = rebuilt;
			ctx.response = rebuilt;
		} else adoptResponse(rebuilt);
	};
	let nextPromise;
	function next(nextCtx) {
		const result = runNext(index, nextCtx);
		nextPromise = result;
		return result;
	}
	async function runNext(caller, nextCtx) {
		signal.throwIfAborted();
		if (nextCtx) {
			if (nextCtx.context) ctx.context = safeObjectMerge(ctx.context, nextCtx.context);
			const keys = Object.keys(nextCtx);
			for (let i = 0; i < keys.length; i++) {
				const key = keys[i];
				if (key === "response") setResponse(nextCtx.response, caller);
				else if (key !== "context") ctx[key] = nextCtx[key];
			}
		}
		const depth = ++index;
		const isTerminal = depth === middlewares.length;
		const middleware = depth < middlewares.length ? middlewares[depth] : isTerminal ? terminal : void 0;
		const middlewareNext = isTerminal && terminalNext ? terminalNext : next;
		if (!middleware) return ctx;
		let result;
		try {
			const pending = middleware({
				...ctx,
				next: middlewareNext
			});
			if (nextPromise && pending === nextPromise) {
				nextPromise = void 0;
				result = await pending;
				signal.throwIfAborted();
			} else if (!isPromise(pending)) {
				result = pending;
				signal.throwIfAborted();
			} else result = await waitForReason(pending, signal, disposeAbandonedResult, disposeAbandonedResult);
		} catch (err) {
			if (depth < returnedDepth) returnedDepth = depth;
			if (returnedDepth > caller) adoptResponse(ctx.response);
			if (signal.aborted) {
				if (result !== void 0) disposeAbandonedResult(result);
				if (err !== signal.reason) disposeAbandonedResult(err);
				throw signal.reason;
			}
			if (err instanceof Response) {
				setResponse(ctx.handlerType === "serverFn" ? toThrownServerFnResponse(err) : err, caller);
				return ctx;
			}
			throw err;
		}
		if (depth < returnedDepth) returnedDepth = depth;
		if (isTerminal && terminalNext && !result) throwRouteHandlerError();
		if (isTerminal && !terminalNext && result instanceof DeferredResponse) {
			if (returnedDepth > caller) {
				adoptResponse(void 0);
				adoptResponse(result.createResponse(event));
			}
			return ctx;
		}
		if (result && result !== ctx) {
			const response = getResponseFromResult(result);
			if (response !== void 0) {
				if (ctx.response !== responseOwnership?.response && ctx.response !== response && returnedDepth > caller) adoptResponse(ctx.response);
				setResponse(response, caller);
			} else setResponse(ctx.response, caller);
			if (returnedDepth > caller && response !== result && result.context && result.context !== ctx.context) ctx.context = safeObjectMerge(ctx.context, result.context);
		} else setResponse(ctx.response, caller);
		return ctx;
	}
	try {
		await runNext(-1);
		let response = ctx.response;
		if (!response) throwRouteHandlerError();
		if (signal.aborted) throw signal.reason;
		returnedDepth = -1;
		if (middlewares.length && ctx.handlerType === "serverFn") {
			const restored = restoreResponseProtocol(response, event);
			if (restored !== response) {
				adoptRebuilt(response, restored);
				response = restored;
			}
		}
		return responseOwnership ? getOwnedResponse(responseOwnership) : response;
	} catch (err) {
		returnedDepth = -1;
		if (responseOwnership) disposeResponseOwnership(responseOwnership, signal.aborted ? signal.reason : err);
		throw err;
	}
}
/**
* Creates the TanStack Start request handler.
*
* @example Backwards-compatible usage (handler callback only):
* ```ts
* export default createStartHandler(defaultStreamHandler)
* ```
*
* @example With CDN URL rewriting:
* ```ts
* export default createStartHandler({
*   handler: defaultStreamHandler,
*   transformAssets: 'https://cdn.example.com',
* })
* ```
*
* @example With per-request URL rewriting:
* ```ts
* export default createStartHandler({
*   handler: defaultStreamHandler,
*   transformAssets: {
*     transform: ({ url }) => {
*       const cdnBase = getRequest().headers.get('x-cdn-base') || ''
*       return { href: `${cdnBase}${url}` }
*     },
*     cache: false,
*   },
* })
* ```
*/
function createStartHandler(cbOrOptions) {
	const handlerOptions = typeof cbOrOptions === "function" ? {} : cbOrOptions;
	const cb = typeof cbOrOptions === "function" ? cbOrOptions : cbOrOptions.handler;
	const finalManifestResolver = createFinalManifestResolver({
		...handlerOptions,
		cacheCreateTransform: true
	});
	const resolveManifestForRequest = finalManifestResolver.resolveCached;
	finalManifestResolver.warmup({ getBaseManifest: () => getBaseManifest(void 0) });
	const startRequestResolver = async (request, requestOpts, event) => {
		const signal = request.signal;
		let router;
		let routerPromise;
		let responseOwnsCleanup = false;
		let response;
		try {
			signal.throwIfAborted();
			const requestUrl = event.requestUrl;
			let url = requestUrl;
			const pathname = url.pathname;
			if (!SERVER_FN_BASE || !pathname.startsWith(SERVER_FN_BASE) || pathname.includes("%") || pathname.startsWith("//")) {
				const normalized = getNormalizedURL(requestUrl);
				url = normalized.url;
				if (normalized.handledProtocolRelativeURL) return finalizeResponse(Response.redirect(url, 308), event);
			}
			const pendingEntries = getEntries();
			const entries = isPromise(pendingEntries) ? await waitForReason(pendingEntries, signal) : pendingEntries;
			const isServerFnRequest = !!SERVER_FN_BASE && url.pathname.startsWith(SERVER_FN_BASE);
			const startInstance = entries.startEntry.startInstance;
			let startOptions;
			if (startInstance) {
				const pendingStartOptions = startInstance.getOptions();
				startOptions = isPromise(pendingStartOptions) ? await waitForReason(pendingStartOptions, signal) : pendingStartOptions;
				signal.throwIfAborted();
			} else startOptions = {};
			const { hasPluginAdapters, pluginSerializationAdapters } = entries.pluginAdapters;
			const serializationAdapters = [
				...startOptions.serializationAdapters || [],
				...hasPluginAdapters ? pluginSerializationAdapters : [],
				ServerFunctionSerializationAdapter
			];
			const requestStartOptions = {
				...startOptions,
				requestMiddleware: startInstance ? startOptions.requestMiddleware : isServerFnRequest ? [defaultCsrfMiddleware] : void 0,
				serializationAdapters
			};
			const requestMiddleware = requestStartOptions.requestMiddleware;
			let executedRequestMiddlewares;
			let flattenedRequestMiddlewares = [];
			if (requestMiddleware?.length) {
				executedRequestMiddlewares = /* @__PURE__ */ new Set();
				flattenedRequestMiddlewares = flattenMiddlewares(requestMiddleware, void 0, executedRequestMiddlewares);
			}
			const getRouter = () => {
				routerPromise ??= (async () => {
					signal.throwIfAborted();
					const routerUrl = url === requestUrl ? getNormalizedURL(url).url : url;
					const pendingRouter = entries.routerEntry.getRouter();
					const requestRouter = isPromise(pendingRouter) ? await waitForReason(pendingRouter, signal) : pendingRouter;
					let isShell = IS_SHELL_ENV;
					if (IS_PRERENDERING && !isShell) isShell = request.headers.get(HEADERS.TSS_SHELL) === "true";
					const history = createServerHistory(routerUrl.pathname + routerUrl.search + routerUrl.hash);
					requestRouter.update({
						history,
						isShell,
						isPrerendering: IS_PRERENDERING,
						origin: requestRouter.options.origin ?? routerUrl.origin,
						defaultSsr: requestStartOptions.defaultSsr,
						serializationAdapters: requestRouter.options.serializationAdapters?.length ? [...requestStartOptions.serializationAdapters, ...requestRouter.options.serializationAdapters] : requestStartOptions.serializationAdapters,
						basepath: ROUTER_BASEPATH
					});
					router = requestRouter;
					return requestRouter;
				})();
				return routerPromise;
			};
			const handlerType = isServerFnRequest ? "serverFn" : "router";
			const startContext = {
				getRouter,
				startOptions: requestStartOptions,
				request,
				executedRequestMiddlewares,
				handlerType
			};
			let terminal;
			if (isServerFnRequest) {
				const serverFnId = url.pathname.slice(SERVER_FN_BASE.length).split("/")[0];
				if (!serverFnId) throw new Error("Invalid server action param for serverFnId");
				terminal = ({ context }) => runWithStartContext({
					...startContext,
					contextAfterGlobalMiddlewares: context
				}, () => handleServerAction({
					request,
					serverFnId
				}));
			} else {
				const executeRouter = async (serverContext, matchedRoutes, routerInstance) => {
					if (!/(^|,)\s*(\*\/\*|text\/html)/.test(request.headers.get("Accept") || "*/*")) return normalizeSsrResponse(Response.json({ error: "Only HTML requests are supported here" }, { status: 406 }));
					const pendingManifest = resolveManifestForRequest({
						request,
						requestInlineCss: requestOpts?.inlineCss,
						getBaseManifest: () => getBaseManifest(matchedRoutes)
					});
					const manifest = isPromise(pendingManifest) ? await waitForReason(pendingManifest, signal) : pendingManifest;
					const earlyHints = createEarlyHintsForRequest(requestOpts);
					earlyHints?.collectStatic({
						manifest,
						matchedRoutes
					});
					const storedStartContext = getStartContext({ throwIfNotFound: false });
					attachRouterServerSsrUtils({
						router: routerInstance,
						manifest,
						getRequestAssets: () => storedStartContext?.requestAssets
					});
					routerInstance.options.additionalContext = { serverContext };
					await routerInstance.load({
						_signal: signal,
						_skipLocationUpdate: true
					});
					signal.throwIfAborted();
					if (routerInstance._serverResult?.type === "redirect") return normalizeSsrResponse(routerInstance._serverResult.redirect);
					earlyHints?.collectDynamic(_getRenderedMatches(routerInstance.stores.matches.get()));
					await routerInstance.serverSsr.dehydrate({
						requestAssets: storedStartContext?.requestAssets,
						signal
					});
					signal.throwIfAborted();
					const responseHeaders = getStartResponseHeaders(routerInstance);
					earlyHints?.appendResponseHeaders(responseHeaders);
					signal.throwIfAborted();
					return normalizeSsrResponse(await cb({
						request,
						router: routerInstance,
						responseHeaders
					}));
				};
				terminal = ({ context }) => runWithStartContext({
					...startContext,
					contextAfterGlobalMiddlewares: context
				}, () => handleServerRoutes({
					getRouter,
					request,
					executeRouter,
					context,
					executedRequestMiddlewares,
					signal,
					event
				}));
			}
			const middlewareCtx = {
				request,
				pathname: url.pathname,
				handlerType,
				context: createNullProtoObject(requestOpts?.context)
			};
			let middlewareResponse;
			try {
				if (!isServerFnRequest && flattenedRequestMiddlewares.length === 0) middlewareResponse = await terminal(middlewareCtx);
				else middlewareResponse = await executeMiddleware(flattenedRequestMiddlewares.map((d) => d.options.server), terminal, middlewareCtx, signal, event);
			} catch (error) {
				if (signal.aborted) throw error;
				if (error instanceof Response) middlewareResponse = reconcileResponse(error, event);
				else if (!isServerFnRequest) throw error;
				else {
					const disposeLate = createLateResponseDisposer(signal);
					middlewareResponse = await waitForReason(runWithStartContext({
						...startContext,
						contextAfterGlobalMiddlewares: middlewareCtx.context
					}, () => createServerFnErrorResponse(error)), signal, disposeLate, disposeLate);
					middlewareResponse = reconcileResponse(middlewareResponse, event);
				}
			}
			let result;
			try {
				result = normalizeSsrResponse(middlewareResponse);
				if (isRedirect(result.response)) result = await handleRedirectResponse(result, getRouter, signal, isServerFnRequest && request.headers.get("x-tsr-serverFn") === "true", event);
				if (request.method === "HEAD" && result.response.body !== null) {
					const source = result.response;
					result = stripSsrResponseBody(result, "HEAD body stripped");
					transferResponseMetadata(source, result.response);
				}
			} catch (error) {
				disposeResponseResult(middlewareResponse, signal.aborted ? signal.reason : error);
				throw error;
			}
			bindSsrResponseToRequest(router, result, signal);
			signal.throwIfAborted();
			responseOwnsCleanup = result.serverSsrCleanup === "stream";
			response = result.response;
		} finally {
			if (router?.serverSsr && !responseOwnsCleanup) {
				router.serverSsr.cleanup();
				if (response) response = finalizeResponse(response, event);
			}
		}
		return response;
	};
	return withStartRequest(startRequestResolver);
}
var relativeRedirectProtocols = /* @__PURE__ */ new Set();
var SERIALIZED_REDIRECT_HEADERS = /* @__PURE__ */ new Map([
	["content-type", "application/json"],
	["location", null],
	[X_TSS_RAW_RESPONSE, null],
	[X_TSS_SERIALIZED, null]
]);
async function handleRedirectResponse(ssrResponse, getRouter, signal, serializeRedirect, event) {
	signal.throwIfAborted();
	const redirect = ssrResponse.response;
	if (!isRedirect(redirect)) return ssrResponse;
	const opts = redirect.options;
	const href = redirect.headers.get("Location") || opts.href;
	if (!href && opts.to && typeof opts.to === "string" && !opts.to.startsWith("/")) throw new Error(`Server side redirects must use absolute paths via the 'href' or 'to' options. The redirect() method's "to" property accepts an internal path only. Use the "href" property to provide an external URL. Received: ${JSON.stringify(opts)}`);
	if (!href && [
		"params",
		"search",
		"hash"
	].some((d) => typeof opts[d] === "function")) throw new Error(`Server side redirects must use static search, params, and hash values and do not support functional values. Received functional values for: ${Object.keys(opts).filter((d) => typeof opts[d] === "function").map((d) => `"${d}"`).join(", ")}`);
	signal.throwIfAborted();
	if (href && !isDangerousProtocol(href, relativeRedirectProtocols)) {
		opts.href = href;
		redirect.headers.set("Location", href);
	} else {
		const router = await getRouter();
		signal.throwIfAborted();
		router.resolveRedirect(redirect);
	}
	if (serializeRedirect) {
		const redirectOptions = { ...opts };
		delete redirectOptions.headers;
		redirectOptions.isSerializedRedirect = true;
		const responseHeaders = new Headers(redirect.headers);
		responseHeaders.set("content-type", "application/json");
		responseHeaders.delete("location");
		responseHeaders.delete(X_TSS_RAW_RESPONSE);
		responseHeaders.delete(X_TSS_SERIALIZED);
		const body = JSON.stringify(redirectOptions);
		if (body === void 0) throw new TypeError("Value is not JSON serializable");
		disposeSsrResponse(ssrResponse, "redirect response replaced");
		return {
			response: createFinalizedResponse(body, responseHeaders, SERIALIZED_REDIRECT_HEADERS, event),
			serverSsrCleanup: "none"
		};
	}
	ssrResponse.response = finalizeResponse(redirect, event);
	return ssrResponse;
}
function withParsedParams(handler, matchedRoutes) {
	if (!matchedRoutes.some((route) => route.options.params?.parse ?? route.options.parseParams)) return handler;
	return (ctx) => {
		const params = Object.assign(Object.create(null), ctx.params);
		for (const route of matchedRoutes) {
			const parse = route.options.params?.parse ?? route.options.parseParams;
			if (parse) Object.assign(params, parse(params));
		}
		return handler({
			...ctx,
			params
		});
	};
}
async function handleServerRoutes({ getRouter, request, executeRouter, context, executedRequestMiddlewares, signal, event }) {
	const router = await getRouter();
	const { pathname } = router.latestLocation;
	const [matchedRoutes, rawParams, foundRoute] = router.getMatchedRoutes(pathname);
	const isExactMatch = foundRoute && rawParams["**"] === void 0;
	const routeMiddlewares = [];
	let terminalHandler = (ctx) => executeRouter(ctx.context, matchedRoutes, router);
	let terminalNext;
	for (const route of matchedRoutes) {
		const serverMiddleware = route.options.server?.middleware;
		if (serverMiddleware) {
			const flattened = flattenMiddlewares(serverMiddleware);
			for (const m of flattened) if (!executedRequestMiddlewares?.has(m)) routeMiddlewares.push(m.options.server);
		}
	}
	const server = foundRoute?.options.server;
	if (server?.handlers && isExactMatch) {
		const handlers = typeof server.handlers === "function" ? server.handlers({ createHandlers: (d) => d }) : server.handlers;
		const requestMethod = request.method.toUpperCase();
		const handler = requestMethod === "HEAD" ? handlers["HEAD"] ?? handlers["GET"] ?? handlers["ANY"] : handlers[requestMethod] ?? handlers["ANY"];
		if (handler) {
			const mayDefer = !!foundRoute.options.component;
			if (typeof handler !== "function") {
				if (handler.middleware?.length) {
					const handlerMiddlewares = flattenMiddlewares(handler.middleware);
					for (const m of handlerMiddlewares) routeMiddlewares.push(m.options.server);
				}
			}
			const routeHandler = typeof handler === "function" ? handler : handler.handler;
			if (routeHandler) {
				const parsedHandler = withParsedParams(routeHandler, matchedRoutes);
				if (!mayDefer) {
					terminalHandler = parsedHandler;
					terminalNext = throwIfMayNotDefer;
				} else routeMiddlewares.push(parsedHandler);
			}
		}
	}
	const response = await executeMiddleware(routeMiddlewares, terminalHandler, {
		request,
		context,
		params: rawParams,
		pathname,
		handlerType: "router"
	}, signal, event, terminalNext);
	return normalizeSsrResponse(response);
}
var fetch$1 = createStartHandler(defaultStreamHandler);
var createServerEntry = createServerEntry$1;
var server_default$1 = createServerEntry({ fetch: fetch$1 });
var userRole = pgEnum("user_role", [
	"customer",
	"provider",
	"admin"
]);
var user = pgTable("user", {
	id: uuid("id").primaryKey().defaultRandom(),
	name: text("name").notNull(),
	email: text("email").notNull().unique(),
	emailVerified: boolean("email_verified").default(false).notNull(),
	image: text("image"),
	phone: text("phone"),
	role: userRole("role").default("customer").notNull(),
	createdAt: timestamp("created_at").defaultNow().notNull(),
	updatedAt: timestamp("updated_at").defaultNow().$onUpdate(() => /* @__PURE__ */ new Date()).notNull()
}, (table) => [unique("user_id_role_unique").on(table.id, table.role)]);
var session = pgTable("session", {
	id: uuid("id").primaryKey().defaultRandom(),
	expiresAt: timestamp("expires_at").notNull(),
	token: text("token").notNull().unique(),
	createdAt: timestamp("created_at").defaultNow().notNull(),
	updatedAt: timestamp("updated_at").$onUpdate(() => /* @__PURE__ */ new Date()).notNull(),
	ipAddress: text("ip_address"),
	userAgent: text("user_agent"),
	userId: uuid("user_id").notNull().references(() => user.id, { onDelete: "cascade" })
}, (table) => [index("session_userId_idx").on(table.userId)]);
var account = pgTable("account", {
	id: uuid("id").primaryKey().defaultRandom(),
	accountId: text("account_id").notNull(),
	providerId: text("provider_id").notNull(),
	userId: uuid("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
	accessToken: text("access_token"),
	refreshToken: text("refresh_token"),
	idToken: text("id_token"),
	accessTokenExpiresAt: timestamp("access_token_expires_at"),
	refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
	scope: text("scope"),
	password: text("password"),
	createdAt: timestamp("created_at").defaultNow().notNull(),
	updatedAt: timestamp("updated_at").$onUpdate(() => /* @__PURE__ */ new Date()).notNull()
}, (table) => [index("account_userId_idx").on(table.userId)]);
var verification = pgTable("verification", {
	id: uuid("id").primaryKey().defaultRandom(),
	identifier: text("identifier").notNull(),
	value: text("value").notNull(),
	expiresAt: timestamp("expires_at").notNull(),
	createdAt: timestamp("created_at").defaultNow().notNull(),
	updatedAt: timestamp("updated_at").defaultNow().$onUpdate(() => /* @__PURE__ */ new Date()).notNull()
}, (table) => [index("verification_identifier_idx").on(table.identifier)]);
var userRelations = relations(user, ({ many }) => ({
	sessions: many(session),
	accounts: many(account)
}));
var sessionRelations = relations(session, ({ one }) => ({ user: one(user, {
	fields: [session.userId],
	references: [user.id]
}) }));
var accountRelations = relations(account, ({ one }) => ({ user: one(user, {
	fields: [account.userId],
	references: [user.id]
}) }));
var schema_exports = /* @__PURE__ */ __exportAll({
	account: () => account,
	accountRelations: () => accountRelations,
	adminProfile: () => adminProfile,
	approvalStatus: () => approvalStatus,
	availabilityStatus: () => availabilityStatus,
	bookingPayment: () => bookingPayment,
	bookingPaymentStatus: () => bookingPaymentStatus,
	categorySuggestion: () => categorySuggestion,
	customerProfile: () => customerProfile,
	notification: () => notification,
	providerAvailability: () => providerAvailability,
	providerService: () => providerService,
	providerServiceArea: () => providerServiceArea,
	providerSetupDraft: () => providerSetupDraft,
	recurrenceUnit: () => recurrenceUnit,
	recurringRequest: () => recurringRequest,
	requestStatus: () => requestStatus,
	service: () => service,
	serviceFeedback: () => serviceFeedback,
	servicePackage: () => servicePackage,
	serviceProvider: () => serviceProvider,
	serviceRequest: () => serviceRequest,
	session: () => session,
	sessionRelations: () => sessionRelations,
	slotBooking: () => slotBooking,
	slotBookingOffer: () => slotBookingOffer,
	user: () => user,
	userRelations: () => userRelations,
	userRole: () => userRole,
	verification: () => verification,
	visit: () => visit
});
var customerProfile = pgTable("customer_profile", {
	userId: uuid("user_id").primaryKey(),
	role: userRole("role").default("customer").notNull(),
	address: text("address"),
	postalCode: text("postal_code")
}, (table) => [
	foreignKey({
		name: "customer_profile_user_role_fk",
		columns: [table.userId, table.role],
		foreignColumns: [user.id, user.role]
	}).onDelete("cascade"),
	check("customer_profile_customer_role", sql`${table.role} = 'customer'`),
	check("customer_profile_address_required", sql`btrim(${table.address}) <> ''`),
	check("customer_profile_location_required", sql`${table.address} is not null or ${table.postalCode} is not null`)
]);
var adminProfile = pgTable("admin_profile", {
	userId: uuid("user_id").primaryKey(),
	role: userRole("role").default("admin").notNull(),
	createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
}, (table) => [
	foreignKey({
		name: "admin_profile_user_role_fk",
		columns: [table.userId, table.role],
		foreignColumns: [user.id, user.role]
	}).onDelete("cascade"),
	check("admin_profile_admin_role", sql`${table.role} = 'admin'`),
	uniqueIndex("admin_profile_single_admin").on(sql`(true)`)
]);
var approvalStatus = pgEnum("approval_status", [
	"pending",
	"approved",
	"rejected"
]);
var providerSetupDraft = pgTable("provider_setup_draft", {
	userId: uuid("user_id").primaryKey().references(() => user.id, { onDelete: "cascade" }),
	revision: integer("revision").notNull().default(0),
	phone: text("phone"),
	serviceIds: uuid("service_ids").array(),
	suggestion: text("suggestion"),
	address: text("address"),
	area: text("area"),
	city: text("city"),
	state: text("state"),
	postalCodes: text("postal_codes").array()
});
var serviceProvider = pgTable("service_provider", {
	userId: uuid("user_id").primaryKey(),
	role: userRole("role").default("provider").notNull(),
	address: text("address"),
	approval: approvalStatus("approval").default("pending").notNull(),
	reviewedBy: uuid("reviewed_by").references(() => user.id),
	reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
	rejectionReason: text("rejection_reason")
}, (table) => [foreignKey({
	name: "service_provider_user_role_fk",
	columns: [table.userId, table.role],
	foreignColumns: [user.id, user.role]
}).onDelete("cascade"), check("service_provider_provider_role", sql`${table.role} = 'provider'`)]);
var providerServiceArea = pgTable("provider_service_area", {
	providerId: uuid("provider_id").notNull().references(() => serviceProvider.userId, { onDelete: "cascade" }),
	postalCode: text("postal_code").notNull()
}, (table) => [primaryKey({ columns: [table.providerId, table.postalCode] }), index().on(table.postalCode)]);
var service = pgTable("service", {
	id: uuid("id").primaryKey().defaultRandom(),
	name: text("name").notNull().unique()
});
var servicePackage = pgTable("service_package", {
	slug: text("slug").primaryKey(),
	serviceId: uuid("service_id").notNull().references(() => service.id),
	name: text("name").notNull(),
	description: text("description").notNull(),
	minutes: integer("minutes").notNull(),
	testAmount: integer("test_amount")
}, (table) => [
	index().on(table.serviceId),
	check("service_package_positive_minutes", sql`${table.minutes} > 0`),
	check("service_package_positive_test_amount", sql`${table.testAmount} > 0`)
]);
var providerService = pgTable("provider_service", {
	providerId: uuid("provider_id").notNull().references(() => serviceProvider.userId, { onDelete: "cascade" }),
	serviceId: uuid("service_id").notNull().references(() => service.id, { onDelete: "cascade" }),
	active: boolean("active").default(true).notNull(),
	approval: approvalStatus("approval").default("pending").notNull(),
	reviewedBy: uuid("reviewed_by").references(() => user.id),
	reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
	rejectionReason: text("rejection_reason")
}, (table) => [primaryKey({ columns: [table.providerId, table.serviceId] }), index().on(table.serviceId)]);
var availabilityStatus = pgEnum("availability_status", [
	"available",
	"busy",
	"unavailable"
]);
var providerAvailability = pgTable("provider_availability", {
	providerId: uuid("provider_id").notNull().references(() => serviceProvider.userId, { onDelete: "cascade" }),
	startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
	endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
	status: availabilityStatus("status").default("available").notNull()
}, (table) => [primaryKey({ columns: [
	table.providerId,
	table.startsAt,
	table.endsAt
] }), check("provider_availability_ordered_times", sql`${table.startsAt} < ${table.endsAt}`)]);
var recurrenceUnit = pgEnum("recurrence_unit", [
	"day",
	"week",
	"month"
]);
var recurringRequest = pgTable("recurring_request", {
	id: uuid("id").primaryKey().defaultRandom(),
	customerId: uuid("customer_id").notNull().references(() => customerProfile.userId),
	providerId: uuid("provider_id").notNull(),
	serviceId: uuid("service_id").notNull(),
	description: text("description").notNull(),
	address: text("address").notNull(),
	startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
	endsAt: timestamp("ends_at", { withTimezone: true }),
	timeZone: text("time_zone").default("UTC").notNull(),
	repeatUnit: recurrenceUnit("repeat_unit").notNull(),
	repeatEvery: integer("repeat_every").default(1).notNull(),
	durationMinutes: integer("duration_minutes").notNull()
}, (table) => [
	foreignKey({
		name: "recurring_request_provider_service_fk",
		columns: [table.providerId, table.serviceId],
		foreignColumns: [providerService.providerId, providerService.serviceId]
	}),
	unique("recurring_request_assignment_unique").on(table.id, table.customerId, table.providerId, table.serviceId),
	index().on(table.customerId),
	check("recurring_request_positive_interval", sql`${table.repeatEvery} > 0 and ${table.durationMinutes} > 0`),
	check("recurring_request_ordered_times", sql`${table.endsAt} is null or ${table.startsAt} < ${table.endsAt}`),
	check("recurring_request_time_zone", sql`timezone(${table.timeZone}, ${table.startsAt}) is not null`),
	check("recurring_request_details_required", sql`btrim(${table.description}) <> '' and btrim(${table.address}) <> ''`)
]);
var requestStatus = pgEnum("request_status", [
	"pending",
	"accepted",
	"declined",
	"completed",
	"expired",
	"cancelled",
	"in_progress",
	"ended_early"
]);
var serviceRequest = pgTable("service_request", {
	id: uuid("id").primaryKey().defaultRandom(),
	customerId: uuid("customer_id").notNull().references(() => customerProfile.userId),
	providerId: uuid("provider_id").notNull(),
	serviceId: uuid("service_id").notNull(),
	recurringRequestId: uuid("recurring_request_id"),
	description: text("description").notNull(),
	address: text("address").notNull(),
	postalCode: text("postal_code"),
	responseDeadline: timestamp("response_deadline", { withTimezone: true }),
	status: requestStatus("status").default("pending").notNull(),
	createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
	respondedAt: timestamp("responded_at", { withTimezone: true }),
	completedAt: timestamp("completed_at", { withTimezone: true }),
	closedAt: timestamp("closed_at", { withTimezone: true }),
	closedBy: uuid("closed_by").references(() => user.id),
	closeReason: text("close_reason"),
	scheduledStartAt: timestamp("scheduled_start_at", { withTimezone: true }),
	scheduledEndAt: timestamp("scheduled_end_at", { withTimezone: true })
}, (table) => [
	foreignKey({
		name: "service_request_provider_service_fk",
		columns: [table.providerId, table.serviceId],
		foreignColumns: [providerService.providerId, providerService.serviceId]
	}),
	foreignKey({
		name: "service_request_availability_fk",
		columns: [
			table.providerId,
			table.scheduledStartAt,
			table.scheduledEndAt
		],
		foreignColumns: [
			providerAvailability.providerId,
			providerAvailability.startsAt,
			providerAvailability.endsAt
		]
	}),
	foreignKey({
		name: "service_request_recurrence_fk",
		columns: [
			table.recurringRequestId,
			table.customerId,
			table.providerId,
			table.serviceId
		],
		foreignColumns: [
			recurringRequest.id,
			recurringRequest.customerId,
			recurringRequest.providerId,
			recurringRequest.serviceId
		]
	}),
	unique("service_request_occurrence_unique").on(table.recurringRequestId, table.scheduledStartAt),
	unique("service_request_customer_status_unique").on(table.id, table.customerId, table.status),
	unique("service_request_id_provider_unique").on(table.id, table.providerId),
	index().on(table.responseDeadline).where(sql`${table.status} = 'pending'`),
	uniqueIndex("service_request_booked_slot_unique").on(table.providerId, table.scheduledStartAt).where(sql`${table.scheduledStartAt} is not null and ${table.status} in ('accepted', 'completed')`),
	index().on(table.customerId, table.createdAt),
	index().on(table.providerId, table.createdAt),
	check("service_request_details_required", sql`btrim(${table.description}) <> '' and btrim(${table.address}) <> ''`),
	check("service_request_slot_pair", sql`(${table.scheduledStartAt} is null) = (${table.scheduledEndAt} is null)`),
	check("service_request_recurrence_needs_slot", sql`${table.recurringRequestId} is null or ${table.scheduledStartAt} is not null`),
	check("service_request_status_times", sql`
      (${table.status} <> 'pending' or ${table.respondedAt} is null)
      and (${table.status} = 'completed') = (${table.completedAt} is not null)
      and (${table.respondedAt} is null or ${table.respondedAt} >= ${table.createdAt})
      and (${table.completedAt} is null or ${table.completedAt} >= ${table.respondedAt})
    `)
]);
var serviceFeedback = pgTable("service_feedback", {
	requestId: uuid("request_id").primaryKey(),
	customerId: uuid("customer_id").notNull(),
	requestStatus: requestStatus("request_status").default("completed").notNull(),
	rating: smallint("rating").notNull(),
	comment: text("comment"),
	createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
}, (table) => [
	foreignKey({
		name: "service_feedback_completed_request_fk",
		columns: [
			table.requestId,
			table.customerId,
			table.requestStatus
		],
		foreignColumns: [
			serviceRequest.id,
			serviceRequest.customerId,
			serviceRequest.status
		]
	}),
	check("service_feedback_completed_only", sql`${table.requestStatus} = 'completed'`),
	check("service_feedback_rating_range", sql`${table.rating} between 1 and 5`)
]);
var visit = pgTable("visit", {
	id: uuid("id").primaryKey().defaultRandom(),
	requestId: uuid("request_id").notNull(),
	providerId: uuid("provider_id").notNull(),
	startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
	endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
	holdUntil: timestamp("hold_until", { withTimezone: true }).notNull(),
	confirmedAt: timestamp("confirmed_at", { withTimezone: true }),
	releasedAt: timestamp("released_at", { withTimezone: true }),
	startedAt: timestamp("started_at", { withTimezone: true }),
	endedAt: timestamp("ended_at", { withTimezone: true }),
	codeNonce: uuid("code_nonce"),
	codeExpiresAt: timestamp("code_expires_at", { withTimezone: true }),
	codeAttempts: integer("code_attempts").notNull().default(0)
}, (table) => [
	foreignKey({
		name: "visit_request_provider_fk",
		columns: [table.requestId, table.providerId],
		foreignColumns: [serviceRequest.id, serviceRequest.providerId]
	}),
	foreignKey({
		name: "visit_slot_fk",
		columns: [
			table.providerId,
			table.startsAt,
			table.endsAt
		],
		foreignColumns: [
			providerAvailability.providerId,
			providerAvailability.startsAt,
			providerAvailability.endsAt
		]
	}),
	uniqueIndex("visit_active_slot_unique").on(table.providerId, table.startsAt).where(sql`${table.releasedAt} is null`),
	uniqueIndex("visit_active_request_unique").on(table.requestId).where(sql`${table.releasedAt} is null`),
	index().on(table.holdUntil).where(sql`${table.confirmedAt} is null and ${table.releasedAt} is null`)
]);
var notification = pgTable("notification", {
	id: uuid("id").primaryKey().defaultRandom(),
	recipientId: uuid("recipient_id").notNull().references(() => user.id, { onDelete: "cascade" }),
	message: text("message").notNull(),
	requestId: uuid("request_id").references(() => serviceRequest.id),
	createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
	readAt: timestamp("read_at", { withTimezone: true })
}, (table) => [index().on(table.recipientId, table.createdAt, table.id)]);
var slotBooking = pgTable("slot_booking", {
	id: uuid("id").primaryKey(),
	customerId: uuid("customer_id").notNull().references(() => customerProfile.userId),
	serviceId: uuid("service_id").notNull().references(() => service.id),
	packageSlug: text("package_slug").notNull().references(() => servicePackage.slug),
	quotedAmount: integer("quoted_amount").notNull(),
	durationMinutes: integer("duration_minutes").notNull(),
	postalCode: text("postal_code").notNull(),
	address: text("address").notNull(),
	startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
	responseDeadline: timestamp("response_deadline", { withTimezone: true }).notNull(),
	requestId: uuid("request_id").unique().references(() => serviceRequest.id),
	expiredAt: timestamp("expired_at", { withTimezone: true }),
	cancelledAt: timestamp("cancelled_at", { withTimezone: true })
}, (table) => [
	index().on(table.customerId),
	check("slot_booking_positive_quote", sql`${table.quotedAmount} > 0 and ${table.durationMinutes} > 0`),
	index().on(table.responseDeadline).where(sql`${table.requestId} is null and ${table.expiredAt} is null and ${table.cancelledAt} is null`)
]);
var slotBookingOffer = pgTable("slot_booking_offer", {
	bookingId: uuid("booking_id").notNull().references(() => slotBooking.id),
	providerId: uuid("provider_id").notNull().references(() => serviceProvider.userId),
	declinedAt: timestamp("declined_at", { withTimezone: true })
}, (table) => [primaryKey({ columns: [table.bookingId, table.providerId] }), index().on(table.providerId)]);
var bookingPaymentStatus = pgEnum("booking_payment_status", [
	"creating",
	"pending",
	"paid",
	"refund_pending",
	"refunded",
	"review"
]);
var bookingPayment = pgTable("booking_payment", {
	bookingId: uuid("booking_id").primaryKey().references(() => slotBooking.id),
	amount: integer("amount").notNull(),
	status: bookingPaymentStatus("status").default("creating").notNull(),
	orderId: text("order_id").unique(),
	paymentId: text("payment_id").unique(),
	refundId: text("refund_id").unique(),
	nextCheckAt: timestamp("next_check_at", { withTimezone: true }).defaultNow().notNull(),
	createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull()
}, (table) => [index().on(table.status, table.nextCheckAt), check("booking_payment_positive_amount", sql`${table.amount} > 0`)]);
var categorySuggestion = pgTable("category_suggestion", {
	id: uuid("id").primaryKey().defaultRandom(),
	providerId: uuid("provider_id").notNull().references(() => serviceProvider.userId),
	name: text("name").notNull(),
	approval: approvalStatus("approval").notNull().default("pending"),
	reviewedBy: uuid("reviewed_by").references(() => user.id),
	reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
	rejectionReason: text("rejection_reason")
}, (table) => [index().on(table.providerId), uniqueIndex("category_suggestion_pending_unique").on(table.providerId, sql`lower(${table.name})`).where(sql`${table.approval} = 'pending'`)]);
var client = src_default(process.env.DATABASE_URL, {
	prepare: false,
	socket: ({ path }, host, port) => {
		return createConnection(path ? { path } : {
			host,
			port,
			noDelay: true,
			autoSelectFamilyAttemptTimeout: 2e3
		});
	}
});
var db = drizzle(client, { schema: schema_exports });
function visitHoldDeadline(proposedAt, slotStartsAt) {
	const twentyFourHoursLater = proposedAt.getTime() + 864e5;
	return new Date(Math.min(twentyFourHoursLater, slotStartsAt.getTime()));
}
var codeDuration = 6e5;
async function notify(transaction, recipientId, message, requestId) {
	await transaction.insert(notification).values({
		recipientId,
		message,
		requestId
	});
}
async function notifyAdmin(transaction, message) {
	const [admin] = await transaction.select({ userId: adminProfile.userId }).from(adminProfile);
	if (admin) await notify(transaction, admin.userId, message);
}
async function notifyHoldExpired(transaction, requestIds) {
	if (!requestIds.length) return;
	const requests = await transaction.select({
		id: serviceRequest.id,
		customerId: serviceRequest.customerId,
		providerId: serviceRequest.providerId
	}).from(serviceRequest).where(inArray(serviceRequest.id, requestIds));
	const bookings = await transaction.select({ requestId: slotBooking.requestId }).from(slotBooking).where(inArray(slotBooking.requestId, requestIds));
	const checkoutRequests = new Set(bookings.map((booking) => booking.requestId));
	await transaction.insert(notification).values(requests.flatMap((request) => [request.customerId, request.providerId].map((recipientId) => {
		const checkout = checkoutRequests.has(request.id);
		return {
			recipientId,
			requestId: checkout ? void 0 : request.id,
			message: checkout ? "The booking hold expired. The slot is available again." : "The proposed visit expired. The provider can offer another time."
		};
	})));
}
async function expireRequestsAndHolds() {
	await db.transaction(async (transaction) => {
		const expired = await transaction.update(serviceRequest).set({ status: "expired" }).where(and(eq(serviceRequest.status, "pending"), lte(serviceRequest.responseDeadline, sql`now()`))).returning({
			id: serviceRequest.id,
			customerId: serviceRequest.customerId
		});
		if (expired.length) await transaction.insert(notification).values(expired.map((request) => ({
			recipientId: request.customerId,
			requestId: request.id,
			message: "Your request expired. You can choose another provider."
		})));
		const unmatched = await transaction.update(slotBooking).set({ expiredAt: sql`now()` }).where(and(isNull(slotBooking.requestId), isNull(slotBooking.expiredAt), isNull(slotBooking.cancelledAt), lte(slotBooking.responseDeadline, sql`now()`))).returning({ customerId: slotBooking.customerId });
		if (unmatched.length) await transaction.insert(notification).values(unmatched.map(({ customerId }) => ({
			recipientId: customerId,
			message: "No provider accepted your requested slot. Choose another time."
		})));
		await notifyHoldExpired(transaction, (await transaction.update(visit).set({ releasedAt: sql`now()` }).where(and(isNull(visit.releasedAt), isNull(visit.confirmedAt), lte(visit.holdUntil, sql`now()`))).returning({ requestId: visit.requestId })).map((hold) => hold.requestId));
	});
}
async function lockRequest(transaction, requestId, actorId) {
	const [request] = await transaction.select().from(serviceRequest).where(and(eq(serviceRequest.id, requestId), sql`not exists (select 1 from slot_booking b where b.request_id = ${serviceRequest.id})`, sql`(${serviceRequest.providerId} = ${actorId} or ${serviceRequest.customerId} = ${actorId})`)).for("update");
	if (!request) throw new Error("This request is unavailable.");
	return request;
}
async function lockActiveVisit(transaction, requestId) {
	const [active] = await transaction.select().from(visit).where(and(eq(visit.requestId, requestId), isNull(visit.releasedAt))).for("update");
	return active;
}
async function releaseVisit(transaction, active, now) {
	await transaction.update(visit).set({
		releasedAt: now,
		codeNonce: null,
		codeExpiresAt: null
	}).where(eq(visit.id, active.id));
}
async function reserveSlot(transaction, request, slotStart, checkoutHoldMs, minimumMinutes = 0) {
	const startsAt = new Date(slotStart);
	const [slot] = await transaction.select().from(providerAvailability).where(and(eq(providerAvailability.providerId, request.providerId), eq(providerAvailability.startsAt, startsAt))).for("update");
	const now = /* @__PURE__ */ new Date();
	if (!slot || slot.status !== "available" || slot.startsAt <= now) throw new Error("Choose an available future slot.");
	if (slot.endsAt.getTime() - slot.startsAt.getTime() < minimumMinutes * 6e4) throw new Error("This slot is too short for the service.");
	await notifyHoldExpired(transaction, (await transaction.update(visit).set({ releasedAt: now }).where(and(eq(visit.providerId, slot.providerId), eq(visit.startsAt, startsAt), isNull(visit.releasedAt), isNull(visit.confirmedAt), lte(visit.holdUntil, now))).returning({ requestId: visit.requestId })).map((hold) => hold.requestId));
	const [reserved] = await transaction.insert(visit).values({
		providerId: slot.providerId,
		startsAt: slot.startsAt,
		endsAt: slot.endsAt,
		requestId: request.id,
		holdUntil: checkoutHoldMs === void 0 ? visitHoldDeadline(now, slot.startsAt) : new Date(Math.min(now.getTime() + checkoutHoldMs, slot.startsAt.getTime()))
	}).onConflictDoNothing().returning({ id: visit.id });
	if (!reserved) throw new Error("That slot is already reserved. Choose another time.");
}
function startCode(nonce) {
	const secret = process.env.BETTER_AUTH_SECRET;
	if (!secret) throw new Error("Set BETTER_AUTH_SECRET to enable start codes.");
	const digest = createHmac("sha256", secret).update(`visit-start:${nonce}`).digest();
	return String(digest.readUInt32BE(0) % 1e6).padStart(6, "0");
}
async function issueStartCode(requestId, customerId) {
	return db.transaction(async (transaction) => {
		const request = await lockRequest(transaction, requestId, customerId);
		const active = await lockActiveVisit(transaction, request.id);
		if (request.customerId !== customerId || request.status !== "accepted" || !active?.confirmedAt) throw new Error("A confirmed visit is required to show the start code.");
		const now = /* @__PURE__ */ new Date();
		if (active.codeNonce && active.codeExpiresAt && active.codeExpiresAt > now) {
			if (active.codeAttempts >= 5) throw new Error("Too many attempts. Try again after the current code expires.");
			return {
				code: startCode(active.codeNonce),
				expiresAt: active.codeExpiresAt.toISOString()
			};
		}
		const nonce = randomUUID();
		const expiresAt = new Date(now.getTime() + codeDuration);
		await transaction.update(visit).set({
			codeNonce: nonce,
			codeExpiresAt: expiresAt,
			codeAttempts: 0
		}).where(eq(visit.id, active.id));
		return {
			code: startCode(nonce),
			expiresAt: expiresAt.toISOString()
		};
	});
}
async function changeRequest(actorId, data) {
	const invalid = () => /* @__PURE__ */ new Error("This action is unavailable for the current request status.");
	if (await db.transaction(async (transaction) => {
		if (data.action === "propose") await transaction.select({ id: serviceProvider.userId }).from(serviceProvider).where(eq(serviceProvider.userId, actorId)).for("no key update");
		const request = await lockRequest(transaction, data.requestId, actorId);
		const isProvider = request.providerId === actorId;
		const recipient = isProvider ? request.customerId : request.providerId;
		const active = await lockActiveVisit(transaction, request.id);
		const now = /* @__PURE__ */ new Date();
		const { status } = request;
		const canRespond = status === "pending" && (!request.responseDeadline || request.responseDeadline > now);
		const setStatus = (value) => transaction.update(serviceRequest).set({ status: value }).where(eq(serviceRequest.id, request.id));
		const send = (message) => notify(transaction, recipient, message, request.id);
		switch (data.action) {
			case "propose":
				if (!isProvider || !data.slotStart || !(canRespond || status === "accepted")) throw invalid();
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
				if (ending ? status !== "in_progress" : !(status === "accepted" || !isProvider && canRespond)) throw invalid();
				if (status !== "pending" && !data.reason) throw new Error("Enter a short reason.");
				if (active) {
					if (ending) await transaction.update(visit).set({ endedAt: now }).where(eq(visit.id, active.id));
					else await releaseVisit(transaction, active, now);
				}
				await transaction.update(serviceRequest).set({
					status: ending ? "ended_early" : "cancelled",
					closedBy: actorId,
					closeReason: data.reason ?? null
				}).where(eq(serviceRequest.id, request.id));
				await send(ending ? "The visit ended early. See the request for details." : "The request was cancelled.");
				break;
			}
			case "start":
				if (!isProvider || status !== "accepted" || !active?.confirmedAt) throw invalid();
				if (!data.code || !active.codeNonce || !active.codeExpiresAt || active.codeExpiresAt <= now || active.codeAttempts >= 5) throw new Error("Ask the customer for a current start code.");
				if (!timingSafeEqual(Buffer.from(startCode(active.codeNonce)), Buffer.from(data.code))) {
					await transaction.update(visit).set({ codeAttempts: active.codeAttempts + 1 }).where(eq(visit.id, active.id));
					return true;
				}
				await transaction.update(visit).set({
					startedAt: now,
					codeNonce: null,
					codeExpiresAt: null
				}).where(eq(visit.id, active.id));
				await setStatus("in_progress");
				await send("Your visit has started.");
				break;
			case "complete":
				if (!isProvider || status !== "in_progress" || !active?.startedAt) throw invalid();
				await transaction.update(visit).set({ endedAt: now }).where(eq(visit.id, active.id));
				await setStatus("completed");
				await send("Your visit was marked completed.");
		}
		return false;
	})) throw new Error("The start code did not match. Check it with the customer.");
}
function razorpayTestKeys() {
	const keyId = process.env.RAZORPAY_KEY_ID?.trim();
	const secret = process.env.RAZORPAY_KEY_SECRET?.trim();
	return keyId?.startsWith("rzp_test_") && secret ? {
		keyId,
		secret
	} : void 0;
}
function validSignature(value, signature, secret) {
	if (!/^[a-f\d]{64}$/i.test(signature)) return false;
	return timingSafeEqual(createHmac("sha256", secret).update(value).digest(), Buffer.from(signature, "hex"));
}
var orderId = string().regex(/^order_[A-Za-z0-9]+$/);
var paymentId = string().regex(/^pay_[A-Za-z0-9]+$/);
var refundId = string().regex(/^rfnd_[A-Za-z0-9]+$/);
var order = object({
	id: orderId,
	amount: number().int(),
	currency: string()
});
var payment = object({
	id: paymentId,
	order_id: orderId,
	amount: number().int(),
	currency: string(),
	status: string(),
	amount_refunded: number().int().default(0)
});
var refund = object({
	id: refundId,
	payment_id: paymentId,
	amount: number().int(),
	currency: string(),
	status: string()
});
async function gateway(path, shape, body, refundKey) {
	const keys = razorpayTestKeys();
	if (!keys) throw new Error("Razorpay Test Mode credentials are required.");
	const response = await fetch(`https://api.razorpay.com/v1${path}`, {
		method: body ? "POST" : "GET",
		headers: {
			Authorization: `Basic ${Buffer.from(`${keys.keyId}:${keys.secret}`).toString("base64")}`,
			...body ? { "Content-Type": "application/json" } : {},
			...refundKey ? { "X-Refund-Idempotency": refundKey } : {}
		},
		body: body ? JSON.stringify(body) : void 0,
		redirect: "error",
		signal: AbortSignal.timeout(8e3)
	});
	if (!response.ok) throw new Error("Razorpay could not complete the request.");
	return shape.parse(await response.json());
}
var createGatewayOrder = (amount, receipt) => gateway("/orders", order, {
	amount,
	currency: "INR",
	receipt
});
var fetchGatewayPayment = (id) => gateway(`/payments/${paymentId.parse(id)}`, payment);
var fetchOrderPayments = (id) => gateway(`/orders/${orderId.parse(id)}/payments`, object({ items: array(payment) }));
var createGatewayRefund = (id, amount, key) => gateway(`/payments/${paymentId.parse(id)}/refund`, refund, {
	amount,
	speed: "normal"
}, key);
var fetchGatewayRefund = (id, refundReference) => gateway(`/payments/${paymentId.parse(id)}/refunds/${refundId.parse(refundReference)}`, refund);
var minute = 6e4;
var recoveryWindow = 10080 * minute;
var checkoutReceipt = (id) => `tap_${id.replaceAll("-", "")}`;
async function startBookingPayment(customerId, id) {
	const keys = razorpayTestKeys();
	if (!keys) throw new Error("Test checkout is currently unavailable.");
	const intent = await db.transaction(async (transaction) => {
		const [booking] = await transaction.select().from(slotBooking).where(and(eq(slotBooking.id, id), eq(slotBooking.customerId, customerId))).for("update");
		if (!booking?.requestId || booking.cancelledAt) throw new Error("There is no held slot for this booking.");
		const [hold] = await transaction.select({ id: visit.id }).from(visit).where(and(eq(visit.requestId, booking.requestId), isNull(visit.releasedAt), isNull(visit.confirmedAt), gt(visit.holdUntil, sql`clock_timestamp()`))).for("update");
		if (!hold) throw new Error("Your slot hold expired. Choose another time.");
		const [existing] = await transaction.select().from(bookingPayment).where(eq(bookingPayment.bookingId, id));
		if (existing) {
			if (existing.status === "pending" && existing.orderId) return {
				amount: existing.amount,
				orderId: existing.orderId
			};
			throw new Error(existing.status === "creating" ? "Checkout is opening. Try again in a moment." : "This payment needs review. Check the booking status.");
		}
		await transaction.insert(bookingPayment).values({
			bookingId: id,
			amount: booking.quotedAmount,
			nextCheckAt: new Date(Date.now() + minute)
		});
		return {
			amount: booking.quotedAmount,
			orderId: null
		};
	});
	if (intent.orderId) return {
		keyId: keys.keyId,
		...intent,
		orderId: intent.orderId
	};
	try {
		const order = await createGatewayOrder(intent.amount, checkoutReceipt(id));
		if (order.amount !== intent.amount || order.currency !== "INR") throw new Error("The checkout order did not match the booking.");
		await db.update(bookingPayment).set({
			orderId: order.id,
			status: "pending",
			nextCheckAt: new Date(Date.now() + 3e4)
		}).where(eq(bookingPayment.bookingId, id));
		return {
			keyId: keys.keyId,
			amount: intent.amount,
			orderId: order.id
		};
	} catch {
		await flagPaymentReview(id, "A service checkout order needs reconciliation in Razorpay.");
		throw new Error("Checkout could not be opened. The order needs review before you retry.");
	}
}
async function flagPaymentReview(id, message) {
	await db.transaction(async (transaction) => {
		const [changed] = await transaction.update(bookingPayment).set({ status: "review" }).where(and(eq(bookingPayment.bookingId, id), or(eq(bookingPayment.status, "creating"), eq(bookingPayment.status, "pending"), eq(bookingPayment.status, "refund_pending")))).returning({ id: bookingPayment.bookingId });
		if (changed) await notifyAdmin(transaction, `${message} Reference ${checkoutReceipt(id)}.`);
	});
}
async function settleCapture(id, payment) {
	return db.transaction(async (transaction) => {
		const [booking] = await transaction.select().from(slotBooking).where(eq(slotBooking.id, id)).for("update");
		const [intent] = await transaction.select().from(bookingPayment).where(eq(bookingPayment.bookingId, id)).for("update");
		if (!booking?.requestId || !intent || intent.status !== "pending") return;
		if (payment.order_id !== intent.orderId || payment.amount !== intent.amount || payment.currency !== "INR") throw new Error("The payment does not match this booking.");
		if (payment.status !== "captured" && payment.status !== "refunded") return;
		const refunded = payment.status === "refunded" && payment.amount_refunded === payment.amount;
		if (!refunded && (payment.amount_refunded > 0 || payment.status === "refunded")) {
			await transaction.update(bookingPayment).set({
				status: "review",
				paymentId: payment.id
			}).where(eq(bookingPayment.bookingId, id));
			await notifyAdmin(transaction, `A booking payment was partially refunded in Razorpay. Reference ${checkoutReceipt(id)}.`);
			return;
		}
		const [confirmed] = payment.amount_refunded === 0 && payment.status === "captured" && !booking.cancelledAt ? await transaction.update(visit).set({ confirmedAt: sql`clock_timestamp()` }).where(and(eq(visit.requestId, booking.requestId), isNull(visit.releasedAt), isNull(visit.confirmedAt), gt(visit.holdUntil, sql`clock_timestamp()`))).returning({ providerId: visit.providerId }) : [];
		const status = confirmed ? "paid" : refunded ? "refunded" : "refund_pending";
		await transaction.update(bookingPayment).set({
			paymentId: payment.id,
			status,
			nextCheckAt: /* @__PURE__ */ new Date()
		}).where(eq(bookingPayment.bookingId, id));
		await notify(transaction, booking.customerId, confirmed ? "Your payment was verified and your visit is confirmed." : status === "refunded" ? "Your booking payment was refunded." : "Your slot is unavailable. The payment has been queued for a full refund.");
		if (confirmed) await notify(transaction, confirmed.providerId, "The booking is confirmed.");
	});
}
async function verifyBookingPayment(customerId, id, value) {
	const keys = razorpayTestKeys();
	const [intent] = await db.select({ orderId: bookingPayment.orderId }).from(bookingPayment).innerJoin(slotBooking, eq(slotBooking.id, bookingPayment.bookingId)).where(and(eq(slotBooking.customerId, customerId), eq(slotBooking.id, id)));
	if (!keys || !intent?.orderId || intent.orderId !== value.orderId || !validSignature(`${intent.orderId}|${value.paymentId}`, value.signature, keys.secret)) throw new Error("The payment signature could not be verified.");
	await settleCapture(id, await fetchGatewayPayment(value.paymentId));
}
async function receiveCapturedPayment(orderId, paymentId) {
	const [intent] = await db.select({ id: bookingPayment.bookingId }).from(bookingPayment).where(and(eq(bookingPayment.orderId, orderId), eq(bookingPayment.status, "pending")));
	if (intent) await settleCapture(intent.id, await fetchGatewayPayment(paymentId));
}
async function reconcileOne(intent) {
	const id = intent.bookingId;
	if (intent.status === "creating") await flagPaymentReview(id, "A service checkout order needs reconciliation in Razorpay.");
	else if (intent.status === "pending" && intent.orderId) {
		const { items } = await fetchOrderPayments(intent.orderId);
		const payment = items.find((item) => item.status === "captured" || item.status === "refunded");
		if (payment) await settleCapture(id, payment);
	} else if (intent.status === "refund_pending" && intent.paymentId) {
		const refund = intent.refundId ? await fetchGatewayRefund(intent.paymentId, intent.refundId) : await createGatewayRefund(intent.paymentId, intent.amount, id);
		if (refund.payment_id !== intent.paymentId || refund.amount !== intent.amount || refund.currency !== "INR" || refund.status === "failed" || intent.refundId && refund.id !== intent.refundId) await flagPaymentReview(id, "A booking refund needs review in Razorpay.");
		else await db.transaction(async (transaction) => {
			const [updated] = await transaction.update(bookingPayment).set({
				refundId: refund.id,
				status: refund.status === "processed" ? "refunded" : "refund_pending"
			}).where(and(eq(bookingPayment.bookingId, id), eq(bookingPayment.status, "refund_pending"))).returning({ id: bookingPayment.bookingId });
			if (updated && refund.status === "processed") {
				const [booking] = await transaction.select({ customerId: slotBooking.customerId }).from(slotBooking).where(eq(slotBooking.id, id));
				await notify(transaction, booking.customerId, "Your full booking refund was processed.");
			}
		});
	}
}
async function checkOwnedBookingPayment(customerId, id) {
	const [intent] = await db.select({ payment: bookingPayment }).from(bookingPayment).innerJoin(slotBooking, eq(slotBooking.id, bookingPayment.bookingId)).where(and(eq(slotBooking.customerId, customerId), eq(slotBooking.id, id)));
	if (intent && intent.payment.status !== "creating") await reconcileOne(intent.payment);
}
async function reconcileBookingPayments() {
	if (!razorpayTestKeys()) return;
	const pending = await db.transaction(async (transaction) => {
		const due = await transaction.select().from(bookingPayment).where(and(lte(bookingPayment.nextCheckAt, sql`now()`), or(eq(bookingPayment.status, "creating"), eq(bookingPayment.status, "refund_pending"), and(eq(bookingPayment.status, "pending"), gt(bookingPayment.createdAt, /* @__PURE__ */ new Date(Date.now() - recoveryWindow)))))).orderBy(asc(bookingPayment.nextCheckAt)).limit(5).for("update", { skipLocked: true });
		for (const intent of due) await transaction.update(bookingPayment).set({ nextCheckAt: new Date(Date.now() + minute) }).where(eq(bookingPayment.bookingId, intent.bookingId));
		return due;
	});
	for (const intent of pending) try {
		await reconcileOne(intent);
	} catch {
		console.warn("Razorpay booking reconciliation will retry.");
	}
}
var expiryTimer;
var checking = false;
var reconciling = false;
async function checkPayments() {
	if (reconciling) return;
	reconciling = true;
	try {
		await reconcileBookingPayments();
	} catch {
		console.warn("Could not scan booking payments. The next check will retry.");
	} finally {
		reconciling = false;
	}
}
async function checkExpiry() {
	if (checking) return;
	checking = true;
	try {
		await expireRequestsAndHolds();
	} catch {
		console.error("Could not process request and slot expiries. The next check will retry.");
	} finally {
		checking = false;
	}
}
var server_default = createServerEntry({ fetch(request, options) {
	if (!expiryTimer) {
		expiryTimer = setInterval(() => void checkExpiry(), 5e3);
		expiryTimer.unref();
		setInterval(() => void checkPayments(), 3e4).unref();
		checkExpiry();
	}
	return server_default$1.fetch(request, options);
} });
export { TSS_SERVER_FUNCTION, __exportAll, __reExport, adminProfile, bookingPayment, categorySuggestion, changeRequest, checkOwnedBookingPayment, createServerFn, customerProfile, db, server_default as default, getCookie, getRequestHeaders, getRequestUrl, getServerFnById, issueStartCode, notification, notify, notifyAdmin, orderId, paymentId, providerAvailability, providerService, providerServiceArea, providerSetupDraft, razorpayTestKeys, receiveCapturedPayment, reserveSlot, service, serviceFeedback, servicePackage, serviceProvider, serviceRequest, session, setCookie, setResponseHeader, slotBooking, slotBookingOffer, ssr_exports, startBookingPayment, user, userRole, validSignature, verifyBookingPayment, visit };
