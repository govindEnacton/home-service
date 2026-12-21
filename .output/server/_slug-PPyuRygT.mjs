import { Link } from "./_libs/@tanstack/react-router+[2...].mjs";
import { useRouter } from "./_libs/@tanstack/react-router+[...].mjs";
import { require_lucide_react } from "./_libs/lucide-react.mjs";
import { Button, Card, CardContent, CardHeader, CardTitle, Route$3 } from "./_ssr/router-BWKJnLOW.mjs";
import { formatBookingAmount, serviceIllustration } from "./_ssr/provider-details-BS4_tQES.mjs";
import { StorefrontLocation } from "./_ssr/storefront-location-BRpkwj1m.mjs";
import { require_jsx_runtime } from "./_libs/react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/_slug-PPyuRygT.js
var import_lucide_react = require_lucide_react();
var import_jsx_runtime = require_jsx_runtime();
function ServiceDetail() {
	const { entry, pin, guestPinToSave, availability } = Route$3.useLoaderData();
	const { q } = Route$3.useSearch();
	const router = useRouter();
	const messages = {
		"no-pin": "Enter your PIN to check times near you.",
		"outside-pilot": `PIN ${pin} is outside the current Surat pilot area.`,
		"not-open": `Booking hasn’t opened for ${entry.name.toLowerCase()} yet.`,
		"no-times": `There are no ${entry.name} times for PIN ${pin} in the next 14 days. Try another PIN or browse other services.`,
		"available": `${entry.name} has available times for PIN ${pin}.`,
		"check-failed": "We couldn’t check availability just now. Try again."
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "storefront min-h-svh bg-[#f9f8fd] text-neutral-950",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "storefront-wrap grid gap-6 py-8 sm:py-12",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				variant: "ghost",
				className: "h-11 justify-self-start",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/",
					search: { q },
					hash: "services",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.ArrowLeft, { "aria-hidden": "true" }), " Back to services"]
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid items-start gap-5 md:grid-cols-[1.15fr_1fr]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					"aria-labelledby": "service-name",
					className: "overflow-hidden rounded-3xl border border-[#e6e1f2] bg-white",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: serviceIllustration(entry.slug),
						width: 720,
						height: 440,
						alt: "",
						className: "aspect-[1.63] w-full object-cover"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 p-5 sm:p-7",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-semibold text-[#50427b]",
								children: entry.category
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								id: "service-name",
								className: "storefront-heading",
								children: entry.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "flex items-center gap-2 text-sm text-neutral-600",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.Clock3, {
										className: "size-4",
										"aria-hidden": "true"
									}),
									" About ",
									entry.minutes,
									" minutes"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "max-w-prose leading-relaxed text-neutral-700",
								children: entry.description
							}),
							entry.testAmount && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm font-semibold",
								children: [formatBookingAmount(entry.testAmount), " in Test Mode, after a provider accepts"]
							})
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					"aria-labelledby": "availability-title",
					className: "rounded-3xl border border-[#e6e1f2] bg-white shadow-none",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "availability-title",
						children: "Availability"
					}) }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
						className: "grid justify-items-start gap-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								role: "status",
								className: "text-sm leading-relaxed text-neutral-700",
								children: messages[availability]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StorefrontLocation, {
										pin,
										guestPinToSave
									}),
									availability === "available" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										asChild: true,
										className: "h-11",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
											to: "/book/service/$slug",
											params: { slug: entry.slug },
											search: { pin },
											children: ["See available times ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.ArrowRight, { "aria-hidden": "true" })]
										})
									}),
									availability === "check-failed" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "outline",
										className: "h-11",
										onClick: () => void router.invalidate(),
										children: "Try again"
									})
								]
							}),
							(availability === "no-times" || availability === "outside-pilot" || availability === "not-open") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/",
								hash: "services",
								className: "text-sm font-semibold text-[#50427b] underline underline-offset-4",
								children: "Browse other services"
							})
						]
					})]
				})]
			})]
		})
	});
}
export { ServiceDetail as component };
