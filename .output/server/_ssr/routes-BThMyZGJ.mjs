import { Link } from "../_libs/@tanstack/react-router+[2...].mjs";
import { useRouter } from "../_libs/@tanstack/react-router+[...].mjs";
import { require_lucide_react } from "../_libs/lucide-react.mjs";
import { Accordion, AccordionContent, AccordionHeader, AccordionItem, AccordionTrigger } from "../_libs/@radix-ui/react-accordion+[4...].mjs";
import { Button, Card, CardContent, Route$18 } from "./router-BWKJnLOW.mjs";
import { CustomerAccountMenu } from "./customer-account-nav-CigOvWJI.mjs";
import { Input } from "./input-IsoIm9Y6.mjs";
import { searchCatalog, serviceIllustration } from "./provider-details-BS4_tQES.mjs";
import { StorefrontLocation } from "./storefront-location-BRpkwj1m.mjs";
import { require_jsx_runtime } from "../_libs/react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/routes-BThMyZGJ.js
var import_lucide_react = require_lucide_react();
var import_jsx_runtime = require_jsx_runtime();
var featured = [
	{
		slug: "cleaning",
		title: "A cleaner home",
		description: "Kitchen and bathroom cleaning",
		image: serviceIllustration("sofa-cleaning")
	},
	{
		slug: "plumbing",
		title: "Plumbing repairs",
		image: serviceIllustration("tap-repair")
	},
	{
		slug: "appliance-repair",
		title: "Appliance repair",
		image: serviceIllustration("refrigerator-repair")
	}
];
var faq = [
	["Which areas do you serve?", "We are starting in selected Surat PIN codes. Choose a service and check coverage for your location."],
	["When do I need to sign in?", "You can browse services and check coverage as a guest. Sign in to open your bookings or manage your account."],
	["What happens on an inspection visit?", "The professional looks at the issue and explains what they found. The visit covers the inspection itself."]
];
function Home() {
	const search = Route$18.useSearch();
	const { pin, role, guestPinToSave, packages } = Route$18.useLoaderData();
	const router = useRouter();
	const results = searchCatalog(packages, search.q);
	function searchServices(event) {
		event.preventDefault();
		const q = String(new FormData(event.currentTarget).get("q") ?? "").trim();
		router.navigate({
			to: "/",
			search: { q: q || void 0 },
			hash: "services"
		});
	}
	const bookings = role === "customer" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/bookings",
		children: "My bookings"
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/login",
		search: { next: "bookings" },
		children: "My bookings"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "storefront min-h-svh bg-white text-neutral-950",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: "#main-content",
				className: "sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-white focus:p-3",
				children: "Skip to content"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
				className: "storefront-header sticky top-0 z-20 border-b border-black/10 bg-white/95 backdrop-blur",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "storefront-wrap storefront-header-inner",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/",
							search: {},
							className: "storefront-brand",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "storefront-mark",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.House, { "aria-hidden": "true" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Home Service" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							role: "search",
							action: "/",
							onSubmit: searchServices,
							className: "storefront-search",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								type: "search",
								name: "q",
								defaultValue: search.q,
								maxLength: 80,
								"aria-label": "Search for a service",
								placeholder: "Search for a service",
								className: "h-11 rounded-full bg-neutral-100/70 pr-12 pl-4"
							}, search.q ?? ""), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "submit",
								variant: "ghost",
								size: "icon",
								"aria-label": "Search services",
								className: "absolute top-1/2 right-1 size-9 -translate-y-1/2 rounded-full active:translate-y-[-50%]",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.Search, { "aria-hidden": "true" })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "storefront-header-actions flex shrink-0 items-center gap-1.5 sm:gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StorefrontLocation, {
								pin,
								guestPinToSave
							}), role === "customer" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CustomerAccountMenu, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								className: "h-11 rounded-full px-3.5",
								children: role ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/dashboard",
									children: "Account"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/login",
									search: {
										next: "storefront",
										...search
									},
									children: "Sign in"
								})
							})]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				id: "main-content",
				children: [
					!search.q && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						"aria-labelledby": "storefront-title",
						className: "storefront-wrap pt-7 sm:pt-10",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							id: "storefront-title",
							className: "storefront-heading mb-5 sm:mb-7",
							children: "Home services in Surat"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "storefront-featured",
							children: featured.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: `#service-${item.slug}`,
								className: "storefront-feature",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: item.image,
									width: 720,
									height: 440,
									alt: ""
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "storefront-feature-copy",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xl leading-tight font-semibold sm:text-2xl",
											children: item.title
										}),
										"description" in item && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-sm text-neutral-600",
											children: item.description
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "storefront-feature-link",
											children: ["Explore services ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.ArrowRight, {
												className: "storefront-arrow size-4",
												"aria-hidden": "true"
											})]
										})
									]
								})]
							}, item.slug))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						id: "services",
						className: "storefront-wrap storefront-scroll-target grid gap-9 pt-8 pb-12 sm:gap-12 sm:pt-11 sm:pb-16",
						children: [
							search.q && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
									className: "storefront-heading wrap-anywhere",
									children: [
										"Results for “",
										search.q,
										"”"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									asChild: true,
									variant: "outline",
									className: "h-11",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/",
										search: {},
										children: "Clear search"
									})
								})]
							}),
							!results.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								role: "status",
								className: "rounded-2xl border bg-neutral-50 p-5 text-sm text-neutral-700",
								children: "No services matched. Try a service name such as “tap repair” or “cleaning”."
							}),
							results.map((category) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								id: `service-${category.slug}`,
								"aria-labelledby": `heading-${category.slug}`,
								className: "storefront-scroll-target storefront-shelf",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									id: `heading-${category.slug}`,
									className: "storefront-heading storefront-category-title",
									children: category.title
								}), category.description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1.5 text-sm text-neutral-600",
									children: category.description
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid min-w-0 grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4",
									children: category.packages.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
										className: "storefront-package overflow-hidden rounded-2xl bg-white py-0 shadow-none",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
											to: "/services/$slug",
											params: { slug: item.slug },
											search: { q: search.q },
											"aria-label": `View ${item.name}`,
											className: "block rounded-2xl",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
												src: serviceIllustration(item.slug),
												loading: "lazy",
												width: 720,
												height: 440,
												alt: "",
												className: "aspect-[1.63] w-full object-cover"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
												className: "space-y-2 p-3 sm:p-4",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
														className: "text-[0.95rem] leading-snug font-semibold sm:text-lg",
														children: item.name
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "flex items-center gap-1.5 text-xs text-neutral-600 sm:text-sm",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.Clock3, {
																className: "size-3.5 shrink-0",
																"aria-hidden": "true"
															}),
															"About ",
															item.minutes,
															" min"
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "inline-flex items-center gap-1 text-sm font-semibold text-[#50427b]",
														children: ["View service ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.ChevronRight, {
															className: "size-4",
															"aria-hidden": "true"
														})]
													})
												]
											})]
										})
									}, item.slug))
								})]
							}, category.slug))
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
						id: "help",
						"aria-labelledby": "help-title",
						className: "scroll-mt-16 border-t border-black/5 bg-neutral-100",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "storefront-wrap grid gap-6 py-12 sm:py-16 md:grid-cols-[1fr_1.45fr]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								id: "help-title",
								className: "storefront-heading max-w-72",
								children: "Frequently asked questions"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Accordion, {
								type: "single",
								collapsible: true,
								className: "grid gap-2.5",
								children: faq.map(([question, answer]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AccordionItem, {
									value: question,
									className: "rounded-xl border border-neutral-300 bg-white/65",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccordionHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AccordionTrigger, {
										className: "group flex min-h-14 w-full items-center justify-between gap-4 rounded-xl px-4 py-3 text-left text-sm font-semibold sm:px-5 sm:text-base",
										children: [question, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.Plus, {
											className: "size-4 shrink-0 transition-transform group-data-[state=open]:rotate-45 motion-reduce:transition-none",
											"aria-hidden": "true"
										})]
									}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccordionContent, {
										className: "px-4 pb-4 text-sm leading-relaxed text-neutral-600 sm:px-5",
										children: answer
									})]
								}, question))
							})]
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
				className: "border-t border-neutral-800 bg-neutral-950 text-neutral-50",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "storefront-wrap grid grid-cols-2 gap-7 py-10 sm:grid-cols-[1.25fr_1fr_1fr] sm:py-14",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "col-span-2 sm:col-span-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/",
								search: {
									category: void 0,
									package: void 0
								},
								className: "storefront-brand",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.House, { "aria-hidden": "true" }), "Home Service"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm text-neutral-300",
								children: "Home services in Surat."
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
							"aria-label": "Service links",
							className: "storefront-footer-links",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Services" }), searchCatalog(packages).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/",
								search: {},
								hash: `service-${item.slug}`,
								children: item.name
							}, item.slug))]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
							"aria-label": "Account and help",
							className: "storefront-footer-links",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Account and help" }),
								bookings,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/provider/signup",
									children: "Become a provider"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									href: "#help",
									children: "Frequently asked questions"
								})
							]
						})
					]
				})
			})
		]
	});
}
export { Home as component };
