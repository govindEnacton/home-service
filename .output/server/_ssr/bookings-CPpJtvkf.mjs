import { Link } from "../_libs/@tanstack/react-router+[2...].mjs";
import { require_lucide_react } from "../_libs/lucide-react.mjs";
import { Badge, formatTime, requestStatusLabels } from "./request-list-B5_rMQlr.mjs";
import { Button, Card, CardContent, CardHeader, CardTitle, Route$17 } from "./router-BWKJnLOW.mjs";
import { CustomerAccountNav } from "./customer-account-nav-CigOvWJI.mjs";
import { useWorkspaceUpdates } from "./dashboard-common-CIf4vumU.mjs";
import { bookingGroups } from "./provider-pages-kvzs4PoZ.mjs";
import { slotBookingLabels } from "./slot-booking-status-0OXpsLVT.mjs";
import { require_jsx_runtime } from "../_libs/react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/bookings-CPpJtvkf.js
var import_lucide_react = require_lucide_react();
var import_jsx_runtime = require_jsx_runtime();
var tabs = {
	active: "Active",
	completed: "Completed",
	cancelled: "Cancelled"
};
var empty = {
	active: "New requests and upcoming visits will appear here.",
	completed: "Finished visits will appear here.",
	cancelled: "Cancelled, expired, and declined requests will appear here."
};
var labels = {
	...requestStatusLabels,
	...slotBookingLabels
};
function Bookings() {
	useWorkspaceUpdates();
	const { status = "active", page = 1 } = Route$17.useSearch();
	const { entries, hasNext, inbox } = Route$17.useLoaderData();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "storefront min-h-svh bg-background",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CustomerAccountNav, { inbox }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
			className: "mx-auto grid max-w-5xl gap-5 px-4 py-8 sm:px-6 sm:py-12",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-3xl font-extrabold tracking-tight sm:text-4xl",
					children: "My bookings"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
					"aria-label": "Booking status",
					className: "flex flex-wrap gap-2",
					children: bookingGroups.map((group) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: status === group ? "default" : "outline",
						className: "min-h-11",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/bookings",
							search: { status: group === "active" ? void 0 : group },
							"aria-current": status === group ? "page" : void 0,
							children: tabs[group]
						})
					}, group))
				}),
				entries.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "grid grid-cols-1 gap-3 sm:grid-cols-2",
					children: entries.map((booking) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "min-w-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
							className: "h-full gap-3 rounded-2xl",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-start justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "wrap-anywhere",
									children: booking.title
								}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									variant: booking.status === "completed" || booking.status === "confirmed" ? "success" : status === "cancelled" ? "negative" : "secondary",
									children: labels[booking.status] ?? booking.status
								})]
							}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
								className: "flex flex-1 flex-col items-start gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grow space-y-1 text-sm text-muted-foreground",
									children: [
										booking.startsAt && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "flex items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.CalendarDays, {
												className: "size-4 shrink-0",
												"aria-hidden": "true"
											}), formatTime(booking.startsAt)]
										}),
										booking.provider && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "wrap-anywhere",
											children: booking.provider
										}),
										booking.payment === "refund_pending" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Refund pending" }),
										booking.payment === "refunded" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Refunded" })
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									asChild: true,
									variant: "outline",
									className: "min-h-11",
									children: booking.pilot ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
										to: "/book/$id",
										params: { id: booking.id },
										children: ["View booking ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.ArrowRight, { "aria-hidden": "true" })]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
										to: "/dashboard",
										search: { view: "requests" },
										hash: `request-${booking.id}`,
										children: ["View booking ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.ArrowRight, { "aria-hidden": "true" })]
									})
								})]
							})]
						})
					}, booking.id))
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					className: "rounded-2xl",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, { children: [
						"No ",
						status,
						" bookings"
					] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "grid justify-items-start gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: empty[status]
						}), status === "active" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/",
								hash: "services",
								children: ["Browse services ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.ArrowRight, { "aria-hidden": "true" })]
							})
						})]
					})]
				}),
				(page > 1 || hasNext) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
					"aria-label": "Booking pages",
					className: "flex flex-wrap items-center justify-center gap-2 sm:gap-4",
					children: [
						page > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							variant: "outline",
							className: "min-h-11",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/bookings",
								search: {
									status,
									page: page > 2 ? page - 1 : void 0
								},
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.ChevronLeft, { "aria-hidden": "true" }), " Previous"]
							})
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: "outline",
							className: "min-h-11",
							disabled: true,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.ChevronLeft, { "aria-hidden": "true" }), " Previous"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "px-1 text-sm tabular-nums",
							"aria-current": "page",
							children: ["Page ", page]
						}),
						hasNext ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							variant: "outline",
							className: "min-h-11",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/bookings",
								search: {
									status,
									page: page + 1
								},
								children: ["Next ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.ChevronRight, { "aria-hidden": "true" })]
							})
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: "outline",
							className: "min-h-11",
							disabled: true,
							children: ["Next ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.ChevronRight, { "aria-hidden": "true" })]
						})
					]
				})
			]
		})]
	});
}
export { Bookings as component };
