import "../_runtime.mjs";
import { HeadContent, Link, Scripts, createFileRoute, createRootRoute, createRouter, lazyRouteComponent } from "../_libs/@tanstack/react-router+[2...].mjs";
import { Outlet, notFound, redirect, useRouter } from "../_libs/@tanstack/react-router+[...].mjs";
import { require_react } from "../_libs/react+react-dom.mjs";
import { cva } from "../_libs/class-variance-authority+clsx.mjs";
import { cn } from "../_libs/cn.mjs";
import { Slot } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { require_jsx_runtime } from "../_libs/react.mjs";
import { _enum, array, boolean, email, number, object, string, uuid as uuid$1 } from "../_libs/zod.mjs";
import { datetime } from "../_libs/zod2.mjs";
import { phoneNumber, pinPattern, postalCode, readPin, readSlotSearch, serviceSlugPattern, setupAnswer, storefrontSearch, timeSlot } from "./provider-details-BS4_tQES.mjs";
import { TSS_SERVER_FUNCTION, __exportAll, createServerFn, db, getServerFnById, notification, orderId, paymentId, razorpayTestKeys, receiveCapturedPayment, validSignature } from "./ssr.mjs";
import { bookingGroups, isBookingGroup, isProviderPage, providerPages } from "./provider-pages-kvzs4PoZ.mjs";
import { eq, sql } from "../_libs/drizzle-orm.mjs";
import { auth } from "./auth-BJwOL7LG.mjs";
require_react();
var import_jsx_runtime = require_jsx_runtime();
var buttonVariants = cva("group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4", {
	variants: {
		variant: {
			default: "bg-primary text-primary-foreground hover:bg-primary/80",
			outline: "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
			secondary: "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
			ghost: "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
			destructive: "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40",
			link: "text-primary underline-offset-4 hover:underline"
		},
		size: {
			default: "h-8 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
			xs: "h-6 gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
			sm: "h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
			lg: "h-9 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
			icon: "size-8",
			"icon-xs": "size-6 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
			"icon-sm": "size-7 rounded-[min(var(--radius-md),12px)] in-data-[slot=button-group]:rounded-lg",
			"icon-lg": "size-9"
		}
	},
	defaultVariants: {
		variant: "default",
		size: "default"
	}
});
function Button({ className, variant = "default", size = "default", asChild = false, ...props }) {
	const Comp = asChild ? Slot : "button";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Comp, {
		"data-slot": "button",
		"data-variant": variant,
		"data-size": size,
		className: cn(buttonVariants({
			variant,
			size,
			className
		})),
		...props
	});
}
var styles_default = "/assets/styles-CQTTMVo6.css";
var Route$19 = createRootRoute({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1"
			},
			{ title: "Home Service" }
		],
		links: [{
			rel: "stylesheet",
			href: styles_default
		}, {
			rel: "icon",
			href: "/favicon.ico"
		}]
	}),
	component: Outlet,
	shellComponent: Document,
	notFoundComponent: NotFound
});
function NotFound() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto flex min-h-svh max-w-md flex-col items-start justify-center gap-4 px-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-3xl font-semibold tracking-tight",
				children: "Page not found"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-muted-foreground",
				children: "Check the address and try again."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/",
					children: "Go to home"
				})
			})
		]
	});
}
function Document({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("html", {
		lang: "en",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("head", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadContent, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("body", { children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scripts, {})] })]
	});
}
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var text = (max) => string().trim().min(1).max(max);
var uuid = uuid$1();
var indianPin = string().trim().regex(pinPattern, "Enter a six-digit PIN code.");
createServerFn({ method: "GET" }).handler(createSsrRpc("9985811af1119aa7bfb179bb0fb26cb89d27acb10855fd4473aafb95bc190e69"));
var getStorefrontCatalog = createServerFn({ method: "GET" }).handler(createSsrRpc("8b3c5c2f15d0054ee1b104fbf6a80fc5b392e1a8f781fe4f6207fb8337b4a133"));
var getStorefrontService = createServerFn({ method: "GET" }).validator(object({ slug: string().max(80).regex(serviceSlugPattern) })).handler(createSsrRpc("ffe6b2b8dbbcdcb1e69fdaef6521a609227504a3dcad8b2f4692012904929df1"));
var getPackageBookingOptions = createServerFn({ method: "GET" }).validator(object({
	slug: string().max(80).regex(serviceSlugPattern),
	pin: indianPin.optional()
})).handler(createSsrRpc("ef7e2175902c8fb907b6b4a228f364e2981e7c82a7ddbc7aeb0f44cf0a5ea06f"));
var saveStorefrontPin = createServerFn({ method: "POST" }).validator(object({
	pin: indianPin,
	useGuestDefault: boolean().optional()
})).handler(createSsrRpc("9ded2cad8a7d90f05362df378dc43bf620c91f8277b5f54292f4dedc8f4869e9"));
var getCustomerBookings = createServerFn({ method: "GET" }).validator(object({
	status: _enum(bookingGroups),
	page: number().int().min(1).max(1e6)
})).handler(createSsrRpc("fd0d39e30069d0ccdba7de67a42de6d047311af1ce359c6639be7eb599aa472d"));
var getCustomerProfile = createServerFn({ method: "GET" }).handler(createSsrRpc("50c7fc90de865ad47be61087f63049a90ceba3fcfe5e3a304c2e78c0062f550c"));
var getWorkspace = createServerFn({ method: "GET" }).validator(object({
	serviceId: uuid.optional(),
	postalCode: postalCode.optional(),
	providerPage: _enum(providerPages).optional(),
	hash: string().optional(),
	status: _enum(bookingGroups).optional()
})).handler(createSsrRpc("cdb7ac2afb234ddc6bfc7241e186ab3c1423ceecf48858b490cc9b30486947b1"));
var saveProfile = createServerFn({ method: "POST" }).validator(object({
	address: text(400),
	phone: phoneNumber.optional(),
	name: text(100).optional(),
	postalCode: postalCode.nullable().optional(),
	postalCodes: array(postalCode).max(25).default([])
})).handler(createSsrRpc("68f1e4838a9e75bb7ffb942c17ad1526d2bee0e0584f4d27185b7e5c82d2f9e7"));
var changeProviderPhone = createServerFn({ method: "POST" }).validator(object({ phone: phoneNumber })).handler(createSsrRpc("8e979075c8827caf562cb14fd687c0670b2c17acfefeec6c85ab3074f69bf836"));
var requestProviderEmailChange = createServerFn({ method: "POST" }).validator(object({
	email: string().trim().toLowerCase().pipe(email()),
	password: string().min(1)
})).handler(createSsrRpc("f4a75ff291d2d6c771264145287c5da1f471e3a77ba3aad1b516a3edc86e9973"));
var setupRevision = number().int().nonnegative();
var saveSetupAnswer = createServerFn({ method: "POST" }).validator(object({
	revision: setupRevision,
	answer: setupAnswer
})).handler(createSsrRpc("32963513926d840b0f1b58536ae17998b445d240db503d6c9e49a0ca49f315fd"));
var completeProviderSetup = createServerFn({ method: "POST" }).validator(object({ revision: setupRevision })).handler(createSsrRpc("f07ccc2f5225b7e8d48b389c2c73f0a13c2a02e816c531b92fc3aa67842efd9e"));
var submitOffering = createServerFn({ method: "POST" }).validator(object({ serviceId: uuid })).handler(createSsrRpc("8de723c6eb482b443003501371ef13fd50ec3604c1ee8937dc2e15373f20e7cf"));
var reviewProvider = createServerFn({ method: "POST" }).validator(object({
	providerId: uuid,
	serviceId: uuid.optional(),
	decision: _enum(["approved", "rejected"]),
	reason: string().trim().max(400).optional()
})).handler(createSsrRpc("903f32c786c90cd0ecdb84f40f28488c55bcbb7a12a182b890b3e02be8bf03c8"));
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
})).handler(createSsrRpc("c643cb51f95b4997fb9c7e970d0e4354cf645134f7846ce24c6d9dad42b0b75f"));
var saveAvailability = createServerFn({ method: "POST" }).validator(array(timeSlot.safeExtend({ available: boolean() })).min(1).max(1500).refine((changes) => new Set(changes.map((change) => Date.parse(change.startsAt))).size === changes.length, "Select each time slot only once.")).handler(createSsrRpc("53efbd25da7f8f065ed9995c7e32a686701f88042fc243858f823074fdcf4085"));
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
})).handler(createSsrRpc("339e91b2b8130115f5cdfdbd5c0e8fbaff13d900c83a9c22dc311528c7e0c1a0"));
var getStartCode = createServerFn({ method: "POST" }).validator(object({ requestId: uuid })).handler(createSsrRpc("0b4d5cea4a7a570dfc1dcd12f97c330962f3df1dbfee01ef3b3ca982d629589f"));
var markInboxRead = createServerFn({ method: "POST" }).handler(createSsrRpc("0779e16ba0af3a7576b9945d84e600e6d9d04a283311c88bf76e753098069efe"));
var suggestCategory = createServerFn({ method: "POST" }).validator(object({ name: text(80) })).handler(createSsrRpc("13533543597a1f06957cc1e6c5f070baffff9ff47ea9ab25ef06b21d6c27dbc9"));
var reviewCategory = createServerFn({ method: "POST" }).validator(object({
	id: uuid,
	decision: _enum(["approved", "rejected"]),
	reason: string().trim().max(400).optional()
})).handler(createSsrRpc("16fe32e2927d2a96f3852ecc4e67d5582e48cb12e849604e6a3ec31bfb5d8eeb"));
var setOfferingActive = createServerFn({ method: "POST" }).validator(object({
	serviceId: uuid,
	active: boolean()
})).handler(createSsrRpc("35f2fac05bf4d6d1e20e35dafcf264e0b1a57ab1ce8e87e6629bf2904b3381e9"));
var $$splitComponentImporter$13 = () => import("./routes-BThMyZGJ.mjs");
var Route$18 = createFileRoute("/")({
	validateSearch: storefrontSearch,
	beforeLoad: ({ search }) => {
		if (search.package) throw redirect({
			to: "/services/$slug",
			params: { slug: search.package },
			search: { q: search.q },
			replace: true
		});
	},
	loader: () => getStorefrontCatalog(),
	headers: () => ({ "Cache-Control": "private, no-store" }),
	head: () => ({ meta: [{ title: "Home Service · Home services in Surat" }] }),
	component: lazyRouteComponent($$splitComponentImporter$13, "component")
});
function Card({ className, size = "default", ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		"data-slot": "card",
		"data-size": size,
		className: cn("group/card flex flex-col gap-(--card-spacing) overflow-hidden rounded-xl bg-card py-(--card-spacing) text-sm text-card-foreground ring-1 ring-foreground/10 [--card-spacing:--spacing(4)] has-data-[slot=card-footer]:pb-0 has-[>img:first-child]:pt-0 data-[size=sm]:[--card-spacing:--spacing(3)] data-[size=sm]:has-data-[slot=card-footer]:pb-0 *:[img:first-child]:rounded-t-xl *:[img:last-child]:rounded-b-xl", className),
		...props
	});
}
function CardHeader({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		"data-slot": "card-header",
		className: cn("group/card-header @container/card-header grid auto-rows-min items-start gap-1 rounded-t-xl px-(--card-spacing) has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto] [.border-b]:pb-(--card-spacing)", className),
		...props
	});
}
function CardTitle({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		"data-slot": "card-title",
		className: cn("font-heading text-base leading-snug font-medium group-data-[size=sm]/card:text-sm", className),
		...props
	});
}
function CardDescription({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		"data-slot": "card-description",
		className: cn("text-sm text-muted-foreground", className),
		...props
	});
}
function CardContent({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		"data-slot": "card-content",
		className: cn("px-(--card-spacing)", className),
		...props
	});
}
function CardFooter({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		"data-slot": "card-footer",
		className: cn("flex items-center rounded-b-xl border-t bg-muted/50 p-(--card-spacing)", className),
		...props
	});
}
function Skeleton({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		"data-slot": "skeleton",
		className: cn("animate-pulse rounded-md bg-muted", className),
		...props
	});
}
function DashboardError() {
	const router = useRouter();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "mx-auto max-w-lg px-5 py-12",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: "Couldn’t load your dashboard" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Try again to reload your profile and requests." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			onClick: () => void router.invalidate(),
			children: "Try again"
		}) })] })
	});
}
function DashboardPending() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-5xl space-y-4 p-8",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-9 w-56" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-32 w-full" })]
	});
}
var $$splitErrorComponentImporter$5 = () => import("./bookings-CSg3oVX-.mjs");
var $$splitComponentImporter$12 = () => import("./bookings-CPpJtvkf.mjs");
var Route$17 = createFileRoute("/bookings")({
	validateSearch: (search) => {
		const page = typeof search.page === "string" || typeof search.page === "number" ? Number(search.page) : 1;
		return {
			status: isBookingGroup(search.status) ? search.status : void 0,
			page: Number.isSafeInteger(page) && page > 1 && page <= 1e6 ? page : void 0
		};
	},
	loaderDeps: ({ search }) => ({
		status: search.status ?? "active",
		page: search.page ?? 1
	}),
	loader: async ({ deps }) => {
		const bookings = await getCustomerBookings({ data: deps });
		if (deps.page > 1 && bookings.entries.length === 0) throw redirect({
			to: "/bookings",
			search: { status: deps.status },
			replace: true
		});
		return bookings;
	},
	headers: () => ({ "Cache-Control": "private, no-store" }),
	head: () => ({ meta: [{ title: "My bookings · Home Service" }] }),
	component: lazyRouteComponent($$splitComponentImporter$12, "component"),
	pendingComponent: DashboardPending,
	errorComponent: lazyRouteComponent($$splitErrorComponentImporter$5, "errorComponent")
});
var $$splitErrorComponentImporter$4 = () => import("./dashboard-2lPinBMD.mjs");
var $$splitComponentImporter$11 = () => import("./dashboard-BvJXvVAt.mjs");
var Route$16 = createFileRoute("/dashboard")({
	validateSearch: (search) => ({
		view: isProviderPage(search.view) ? search.view : void 0,
		serviceId: typeof search.serviceId === "string" ? search.serviceId : void 0,
		postalCode: typeof search.postalCode === "string" ? search.postalCode : void 0,
		retry: typeof search.retry === "string" ? search.retry : void 0
	}),
	loaderDeps: ({ search: { serviceId, postalCode, view } }) => ({
		serviceId,
		postalCode,
		view
	}),
	loader: async ({ deps: { serviceId, postalCode, view }, location }) => {
		const workspace = await getWorkspace({ data: {
			serviceId,
			postalCode
		} });
		if (workspace.role === "provider") throw redirect({
			to: "/provider/$view",
			params: { view: view ?? "overview" },
			hash: location.hash,
			replace: true
		});
		if (workspace.role === "customer" && !view && !serviceId && !postalCode) throw redirect({
			to: "/",
			replace: true
		});
		return workspace;
	},
	component: lazyRouteComponent($$splitComponentImporter$11, "component"),
	errorComponent: lazyRouteComponent($$splitErrorComponentImporter$4, "errorComponent"),
	pendingComponent: DashboardPending
});
var redirectSignedIn = createServerFn({ method: "GET" }).handler(createSsrRpc("5d5ed70cbbdf90473a3d488bb4a6a1366e6605918943482ec1100c2358b6140a"));
var getCustomerSignIn = createServerFn({ method: "GET" }).handler(createSsrRpc("18b1573759675124a3f53d27d0c4b33d5718fb1c313a289e8b09ea29ced9dd7f"));
var $$splitComponentImporter$10 = () => import("./login-r64tjfsu.mjs");
var Route$15 = createFileRoute("/login")({
	validateSearch: (search) => ({
		error: typeof search.error === "string" ? search.error : void 0,
		next: search.next === "storefront" || search.next === "booking" || search.next === "tap-repair" || search.next === "bookings" || search.next === "profile" ? search.next : void 0,
		slot: typeof search.slot === "string" && search.slot.length <= 30 ? search.slot : void 0,
		pin: readPin(search.pin),
		...storefrontSearch(search)
	}),
	beforeLoad: () => getCustomerSignIn(),
	component: lazyRouteComponent($$splitComponentImporter$10, "component")
});
var $$splitComponentImporter$9 = () => import("./page-Cxa6rJh5.mjs");
var Route$14 = createFileRoute("/page")({ component: lazyRouteComponent($$splitComponentImporter$9, "component") });
var $$splitErrorComponentImporter$3 = () => import("./profile-vfHsUTTT.mjs");
var $$splitComponentImporter$8 = () => import("./profile-BKvKWUG9.mjs");
var Route$13 = createFileRoute("/profile")({
	loader: () => getCustomerProfile(),
	headers: () => ({ "Cache-Control": "private, no-store" }),
	head: () => ({ meta: [{ title: "Profile · Home Service" }] }),
	component: lazyRouteComponent($$splitComponentImporter$8, "component"),
	pendingComponent: DashboardPending,
	errorComponent: lazyRouteComponent($$splitErrorComponentImporter$3, "errorComponent")
});
var $$splitComponentImporter$7 = () => import("./signup-CaFly7pf.mjs");
var Route$12 = createFileRoute("/signup")({
	beforeLoad: () => getCustomerSignIn(),
	component: lazyRouteComponent($$splitComponentImporter$7, "component")
});
var $$splitComponentImporter$6 = () => import("./login-DdMqowjk.mjs");
var Route$11 = createFileRoute("/admin/login")({
	beforeLoad: () => redirectSignedIn(),
	component: lazyRouteComponent($$splitComponentImporter$6, "component")
});
var Route$10 = createFileRoute("/api/updates")({ server: { handlers: { GET: async ({ request }) => {
	const session = await auth.api.getSession({ headers: request.headers });
	if (!session) return new Response(null, { status: 401 });
	const recipientId = session.user.id;
	let timer;
	let stopped = false;
	const stop = () => {
		if (timer) clearInterval(timer);
		stopped = true;
		request.signal.removeEventListener("abort", stop);
	};
	const encoder = new TextEncoder();
	const stream = new ReadableStream({
		start(controller) {
			let previous = "";
			let checking = false;
			async function tick() {
				if (checking || stopped) return;
				checking = true;
				try {
					const [state] = await db.select({
						count: sql`count(*)`,
						read: sql`count(${notification.readAt})`
					}).from(notification).where(eq(notification.recipientId, recipientId));
					if (stopped) return;
					const key = `${state.count}:${state.read}`;
					controller.enqueue(encoder.encode(key === previous ? ": keepalive\n\n" : "event: workspace\ndata: update\n\n"));
					previous = key;
				} catch {
					if (!stopped) controller.close();
					stop();
				} finally {
					checking = false;
				}
			}
			if (request.signal.aborted) {
				stop();
				controller.close();
				return;
			}
			request.signal.addEventListener("abort", stop, { once: true });
			timer = setInterval(() => void tick(), 1500);
			tick();
		},
		cancel: stop
	});
	return new Response(stream, { headers: {
		"Content-Type": "text/event-stream",
		"Cache-Control": "no-cache, no-transform",
		"X-Accel-Buffering": "no"
	} });
} } } });
var getBookingContact = createServerFn({ method: "GET" }).handler(createSsrRpc("14b7a594e19cb628890d153c385da84ea9a3e8001760f71572f50cb88a17976e"));
var requestPackageBooking = createServerFn({ method: "POST" }).validator(object({
	id: uuid$1(),
	slug: string().max(80).regex(serviceSlugPattern),
	pin: string().regex(pinPattern),
	startsAt: datetime(),
	name: string().trim().min(1).max(100),
	phone: phoneNumber,
	address: string().trim().min(1).max(400)
})).handler(createSsrRpc("9a6ae6d9c27d02da160fa68df60b0df4656f67328439b7fdfabd6720e3ffaad4"));
var getServiceBooking = createServerFn({ method: "GET" }).validator(object({ id: uuid$1() })).handler(createSsrRpc("6556c94131d26fd3143ed82db6d4f7346579358a9e7dd07bcf369dd6231377f8"));
var respondToBookingOffer = createServerFn({ method: "POST" }).validator(object({
	id: uuid$1(),
	decision: _enum(["accept", "decline"])
})).handler(createSsrRpc("349d63ff45a4046d73bdfce2e3f3970e9b83d771ac0f34c6f433f71a2662f2ab"));
var cancelServiceBooking = createServerFn({ method: "POST" }).validator(object({ id: uuid$1() })).handler(createSsrRpc("781ff4e401eac4deec1e20b04a3530a3d528ae150e12c016d775c3bc51cf693c"));
var rateServiceBooking = createServerFn({ method: "POST" }).validator(object({
	id: uuid$1(),
	rating: number().int().min(1).max(5),
	comment: string().trim().max(400).optional()
})).handler(createSsrRpc("03cc8a310d6a275df0cd86db214c92fbc6acc138d412d9688f91b11e149623d4"));
var startServicePayment = createServerFn({ method: "POST" }).validator(object({ id: uuid$1() })).handler(createSsrRpc("93e2f0884b670d2b3bc96b5bbcee3db2f9ab079dca3c6bbd17c9e538a1d598c2"));
var verifyServicePayment = createServerFn({ method: "POST" }).validator(object({
	id: uuid$1(),
	orderId,
	paymentId,
	signature: string().regex(/^[a-f\d]{64}$/i)
})).handler(createSsrRpc("3e8b013c48f8848ad4cdb5a0c0b21e04d3186314aa8d3ff942f353827ef84827"));
var checkServicePayment = createServerFn({ method: "POST" }).validator(object({ id: uuid$1() })).handler(createSsrRpc("a0aa95e5eb8e2e20cf367c05d7c48e26463f2600883f7a9ea69484095ba88299"));
var visitCodeInput = object({
	id: uuid$1(),
	stage: _enum(["arrival", "completion"])
});
var sendServiceVisitCode = createServerFn({ method: "POST" }).validator(visitCodeInput).handler(createSsrRpc("2a06f5cdf5c0ac26943d79348bb51c1b496b3cdd1c16e5576a740fb829b153cc"));
var verifyServiceVisitCode = createServerFn({ method: "POST" }).validator(visitCodeInput.extend({ code: string().regex(/^\d{6}$/, "Enter the six-digit code.") })).handler(createSsrRpc("fd9dcfa740e78759a68075c750d047880fad74afad8698098f4846168ce4a045"));
var $$splitComponentImporter$5 = () => import("../_id-DnJWrjw_.mjs");
var $$splitErrorComponentImporter$2 = () => import("../_id-BkqhQyRt.mjs");
var Route$9 = createFileRoute("/book/$id")({
	loader: async ({ params }) => {
		if (!uuid$1().safeParse(params.id).success) throw notFound();
		const result = await getServiceBooking({ data: { id: params.id } });
		if (result.requiresSignIn) throw redirect({ to: "/login" });
		if (!result.booking) throw notFound();
		return result.booking;
	},
	headers: () => ({ "Cache-Control": "private, no-store" }),
	errorComponent: lazyRouteComponent($$splitErrorComponentImporter$2, "errorComponent"),
	pendingComponent: DashboardPending,
	component: lazyRouteComponent($$splitComponentImporter$5, "component")
});
var Route$8 = createFileRoute("/book/tap-repair")({
	validateSearch: readSlotSearch,
	beforeLoad: ({ search }) => {
		throw redirect({
			to: "/book/service/$slug",
			params: { slug: "tap-repair" },
			search,
			replace: true
		});
	}
});
var Route$7 = createFileRoute("/provider/")({ beforeLoad: () => {
	throw redirect({
		to: "/provider/$view",
		params: { view: "overview" },
		replace: true
	});
} });
var $$splitErrorComponentImporter$1 = () => import("../_view-CaV5hHo-.mjs");
var $$splitComponentImporter$4 = () => import("../_view-BkuarYSQ.mjs");
var Route$6 = createFileRoute("/provider/$view")({
	validateSearch: (search) => ({
		error: typeof search.error === "string" ? search.error : void 0,
		status: isBookingGroup(search.status) ? search.status : void 0
	}),
	loader: async ({ params, location }) => {
		if (!isProviderPage(params.view)) throw notFound();
		const status = "status" in location.search ? location.search.status : void 0;
		const workspace = await getWorkspace({ data: {
			providerPage: params.view,
			hash: location.hash,
			status: isBookingGroup(status) ? status : void 0
		} });
		if (workspace.role !== "provider") throw notFound();
		if (params.view === "services") throw redirect({
			to: "/provider/$view",
			params: { view: "profile" },
			hash: "offerings",
			replace: true
		});
		return {
			workspace,
			view: params.view
		};
	},
	component: lazyRouteComponent($$splitComponentImporter$4, "component"),
	errorComponent: lazyRouteComponent($$splitErrorComponentImporter$1, "errorComponent"),
	pendingComponent: DashboardPending
});
var $$splitComponentImporter$3 = () => import("./login-CAYeiyea.mjs");
var Route$5 = createFileRoute("/provider/login")({
	validateSearch: (search) => ({
		next: isProviderPage(search.next) ? search.next : void 0,
		status: isBookingGroup(search.status) ? search.status : void 0
	}),
	beforeLoad: () => redirectSignedIn(),
	component: lazyRouteComponent($$splitComponentImporter$3, "component")
});
var $$splitComponentImporter$2 = () => import("./signup-BlHc7b_p.mjs");
var Route$4 = createFileRoute("/provider/signup")({
	beforeLoad: () => redirectSignedIn(),
	component: lazyRouteComponent($$splitComponentImporter$2, "component")
});
var $$splitComponentImporter$1 = () => import("../_slug-PPyuRygT.mjs");
var Route$3 = createFileRoute("/services/$slug")({
	validateSearch: (search) => ({ q: storefrontSearch(search).q }),
	loader: async ({ params }) => {
		if (params.slug.length > 80 || !serviceSlugPattern.test(params.slug)) throw notFound();
		const result = await getStorefrontService({ data: { slug: params.slug } });
		if (!result.entry) throw notFound();
		return {
			...result,
			entry: result.entry
		};
	},
	headers: () => ({ "Cache-Control": "private, no-store" }),
	head: ({ loaderData }) => ({ meta: [{ title: `${loaderData?.entry.name ?? "Service"} · Home Service` }] }),
	component: lazyRouteComponent($$splitComponentImporter$1, "component")
});
var Route$2 = createFileRoute("/api/auth/$")({ server: { handlers: {
	GET: ({ request }) => auth.handler(request),
	POST: ({ request }) => auth.handler(request)
} } });
var capture = object({ payload: object({ payment: object({ entity: object({
	id: paymentId,
	order_id: orderId
}) }) }) });
var Route$1 = createFileRoute("/api/razorpay/booking-webhook")({ server: { handlers: { POST: async ({ request }) => {
	const secret = process.env.RAZORPAY_BOOKING_WEBHOOK_SECRET?.trim();
	if (!secret || !razorpayTestKeys()) return new Response(null, { status: 503 });
	const rawBody = await request.text();
	if (!validSignature(rawBody, request.headers.get("x-razorpay-signature") ?? "", secret)) return new Response(null, { status: 401 });
	let payload;
	try {
		payload = JSON.parse(rawBody);
	} catch {
		return new Response(null, { status: 400 });
	}
	const event = object({ event: string() }).safeParse(payload);
	if (!event.success) return new Response(null, { status: 400 });
	if (event.data.event === "payment.captured") {
		const result = capture.safeParse(payload);
		if (!result.success) return new Response(null, { status: 400 });
		const payment = result.data.payload.payment.entity;
		await receiveCapturedPayment(payment.order_id, payment.id);
	}
	return new Response(null, { status: 204 });
} } } });
var $$splitComponentImporter = () => import("../_slug-Bx1EMmZU.mjs");
var $$splitErrorComponentImporter = () => import("../_slug-BE5uXhr6.mjs");
var Route = createFileRoute("/book/service/$slug")({
	validateSearch: readSlotSearch,
	loaderDeps: ({ search }) => search,
	loader: async ({ deps, params }) => {
		if (params.slug.length > 80 || !serviceSlugPattern.test(params.slug)) throw notFound();
		const { entry, pin, role, slots, guestPinToSave } = await getPackageBookingOptions({ data: {
			slug: params.slug,
			pin: deps.pin
		} });
		if (!entry) throw notFound();
		if (!entry.testAmount) throw redirect({
			to: "/services/$slug",
			params: { slug: params.slug }
		});
		const selected = slots.find(({ startsAt }) => startsAt.toISOString() === deps.slot)?.startsAt;
		const contact = role === "customer" && selected ? await getBookingContact() : void 0;
		return {
			entry,
			amount: entry.testAmount,
			pin,
			role,
			slots,
			selected,
			contact,
			guestPinToSave
		};
	},
	headers: () => ({ "Cache-Control": "private, no-store" }),
	errorComponent: lazyRouteComponent($$splitErrorComponentImporter, "errorComponent"),
	pendingComponent: DashboardPending,
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
var IndexRoute = Route$18.update({
	id: "/",
	path: "/",
	getParentRoute: () => Route$19
});
var BookingsRoute = Route$17.update({
	id: "/bookings",
	path: "/bookings",
	getParentRoute: () => Route$19
});
var DashboardRoute = Route$16.update({
	id: "/dashboard",
	path: "/dashboard",
	getParentRoute: () => Route$19
});
var LoginRoute = Route$15.update({
	id: "/login",
	path: "/login",
	getParentRoute: () => Route$19
});
var PageRoute = Route$14.update({
	id: "/page",
	path: "/page",
	getParentRoute: () => Route$19
});
var ProfileRoute = Route$13.update({
	id: "/profile",
	path: "/profile",
	getParentRoute: () => Route$19
});
var SignupRoute = Route$12.update({
	id: "/signup",
	path: "/signup",
	getParentRoute: () => Route$19
});
var AdminLoginRoute = Route$11.update({
	id: "/admin/login",
	path: "/admin/login",
	getParentRoute: () => Route$19
});
var ApiUpdatesRoute = Route$10.update({
	id: "/api/updates",
	path: "/api/updates",
	getParentRoute: () => Route$19
});
var BookIdRoute = Route$9.update({
	id: "/book/$id",
	path: "/book/$id",
	getParentRoute: () => Route$19
});
var BookTapRepairRoute = Route$8.update({
	id: "/book/tap-repair",
	path: "/book/tap-repair",
	getParentRoute: () => Route$19
});
var ProviderIndexRoute = Route$7.update({
	id: "/provider/",
	path: "/provider/",
	getParentRoute: () => Route$19
});
var rootRouteChildren = {
	IndexRoute,
	BookingsRoute,
	DashboardRoute,
	LoginRoute,
	PageRoute,
	ProfileRoute,
	SignupRoute,
	AdminLoginRoute,
	ApiUpdatesRoute,
	BookIdRoute,
	BookTapRepairRoute,
	ProviderViewRoute: Route$6.update({
		id: "/provider/$view",
		path: "/provider/$view",
		getParentRoute: () => Route$19
	}),
	ProviderLoginRoute: Route$5.update({
		id: "/provider/login",
		path: "/provider/login",
		getParentRoute: () => Route$19
	}),
	ProviderSignupRoute: Route$4.update({
		id: "/provider/signup",
		path: "/provider/signup",
		getParentRoute: () => Route$19
	}),
	ServicesSlugRoute: Route$3.update({
		id: "/services/$slug",
		path: "/services/$slug",
		getParentRoute: () => Route$19
	}),
	ProviderIndexRoute,
	ApiAuthSplatRoute: Route$2.update({
		id: "/api/auth/$",
		path: "/api/auth/$",
		getParentRoute: () => Route$19
	}),
	ApiRazorpayBookingWebhookRoute: Route$1.update({
		id: "/api/razorpay/booking-webhook",
		path: "/api/razorpay/booking-webhook",
		getParentRoute: () => Route$19
	}),
	BookServiceSlugRoute: Route.update({
		id: "/book/service/$slug",
		path: "/book/service/$slug",
		getParentRoute: () => Route$19
	})
};
var routeTree = Route$19._addFileChildren(rootRouteChildren)._addFileTypes();
var router_exports = /* @__PURE__ */ __exportAll({ getRouter: () => getRouter });
function getRouter() {
	return createRouter({
		routeTree,
		scrollRestoration: true
	});
}
export { Button, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, DashboardError, Route, Route$12, Route$13, Route$15, Route$16, Route$17, Route$18, Route$3, Route$5, Route$6, Route$9, actOnRequest, cancelServiceBooking, changeProviderPhone, checkServicePayment, completeProviderSetup, getStartCode, markInboxRead, rateServiceBooking, requestPackageBooking, requestProviderEmailChange, respondToBookingOffer, reviewCategory, reviewProvider, router_exports, saveAvailability, saveProfile, saveSetupAnswer, saveStorefrontPin, sendServiceVisitCode, setOfferingActive, startServicePayment, submitOffering, submitRequest, suggestCategory, verifyServicePayment, verifyServiceVisitCode };
