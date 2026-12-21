import { __toESM } from "./_runtime.mjs";
import { require_react } from "./_libs/react+react-dom.mjs";
import { Link, useNavigate } from "./_libs/@tanstack/react-router+[2...].mjs";
import { useHydrated } from "./_libs/@tanstack/react-router+[...].mjs";
import { require_lucide_react } from "./_libs/lucide-react.mjs";
import { Alert, AlertDescription, Field, FieldDescription, FieldLabel, Input } from "./_ssr/input-IsoIm9Y6.mjs";
import { Button, Card, CardContent, CardHeader, CardTitle, Route, requestPackageBooking } from "./_ssr/router-BWKJnLOW.mjs";
import { ActionForm, NativeSelect, NativeSelectOption, formValue, formatTime } from "./_ssr/request-list-B5_rMQlr.mjs";
import { Textarea } from "./_ssr/textarea-Vtz7V_4_.mjs";
import { formatBookingAmount, pilotPins, pinPattern } from "./_ssr/provider-details-BS4_tQES.mjs";
import { StorefrontLocation } from "./_ssr/storefront-location-BRpkwj1m.mjs";
import { require_jsx_runtime } from "./_libs/react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/_slug-Bx1EMmZU.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_lucide_react = require_lucide_react();
var import_jsx_runtime = require_jsx_runtime();
function ServiceBooking() {
	const { entry, amount, pin, role, slots, selected, contact, guestPinToSave } = Route.useLoaderData();
	const search = Route.useSearch();
	const navigate = useNavigate();
	const attempt = (0, import_react.useRef)(void 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "storefront mx-auto grid max-w-2xl gap-5 px-4 py-8 sm:px-6 sm:py-12",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				variant: "ghost",
				className: "h-11 justify-self-start",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/services/$slug",
					params: { slug: entry.slug },
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.ArrowLeft, { "aria-hidden": "true" }), " Back to service"]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
							className: "text-3xl font-extrabold tracking-tight sm:text-4xl",
							children: ["Book ", entry.name]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rounded-lg bg-[#f0eaf9] px-3 py-1 text-sm font-semibold text-[#54427b] dark:bg-[#302642] dark:text-[#d9c9fa]",
							children: formatBookingAmount(amount)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "flex flex-wrap items-center gap-2 text-sm text-muted-foreground",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.Clock3, {
								className: "size-4",
								"aria-hidden": "true"
							}),
							"About ",
							entry.minutes,
							" minutes · Times in IST",
							pin ? ` · PIN ${pin}` : ""
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "Test Mode payment after a provider accepts."
					})
				]
			}),
			search.slot && !selected && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Alert, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: "That time is no longer available. Choose another time below." }) }),
			!selected || !contact || !pin ? slots.length > 0 && pin ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlotPicker, {
				slug: entry.slug,
				pin,
				role,
				slots,
				initialSlot: selected
			}, `${entry.slug}:${pin}`) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Available times" }) }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: !pin ? "Set your service PIN to see times." : !pilotPins.includes(pin) ? "This PIN is outside the Surat pilot area." : `No ${entry.name} times are available for this PIN over the next 14 days.`
				}), !pin && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StorefrontLocation, { guestPinToSave })]
			})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Confirm visit details" }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: formatTime(selected)
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ActionForm, {
				onAction: async (form) => {
					const slot = selected.toISOString();
					if (attempt.current?.slot !== slot || attempt.current.slug !== entry.slug) attempt.current = {
						slot,
						slug: entry.slug,
						id: crypto.randomUUID()
					};
					const result = await requestPackageBooking({ data: {
						id: attempt.current.id,
						slug: entry.slug,
						startsAt: slot,
						pin: formValue(form, "pin"),
						name: formValue(form, "name"),
						phone: formValue(form, "phone"),
						address: formValue(form, "address")
					} });
					await navigate({
						to: "/book/$id",
						params: { id: result.id }
					});
				},
				children: (busy) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
					disabled: busy,
					className: "grid gap-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-4 sm:grid-cols-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldLabel, {
								htmlFor: "visit-name",
								children: "Full name"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "visit-name",
								name: "name",
								autoComplete: "name",
								defaultValue: contact.name,
								required: true,
								maxLength: 100
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldLabel, {
								htmlFor: "visit-phone",
								children: "Phone number"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "visit-phone",
								name: "phone",
								type: "tel",
								autoComplete: "tel",
								defaultValue: contact.phone ?? "",
								required: true,
								maxLength: 24
							})] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldLabel, {
							htmlFor: "visit-address",
							children: "Visit address"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
							id: "visit-address",
							name: "address",
							autoComplete: "street-address",
							defaultValue: contact.pin === pin ? contact.address ?? "" : "",
							required: true,
							maxLength: 400
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldLabel, {
								htmlFor: "visit-pin",
								children: "Visit PIN code"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "visit-pin",
								name: "pin",
								className: "max-w-40",
								inputMode: "numeric",
								autoComplete: "postal-code",
								pattern: pinPattern.source,
								defaultValue: pin,
								required: true,
								maxLength: 6,
								"aria-describedby": "visit-pin-help"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldDescription, {
								id: "visit-pin-help",
								children: "If you change the PIN, we’ll check the time against the new location."
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								className: "h-11",
								children: "Find a provider"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								variant: "outline",
								className: "h-11",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/book/service/$slug",
									params: { slug: entry.slug },
									search: { pin },
									children: "Choose another time"
								})
							})]
						})
					]
				})
			}) })] })
		]
	});
}
var zone = "Asia/Kolkata";
var dayKey = new Intl.DateTimeFormat("en-CA", {
	timeZone: zone,
	year: "numeric",
	month: "2-digit",
	day: "2-digit"
});
var dayLabel = new Intl.DateTimeFormat("en-IN", {
	timeZone: zone,
	weekday: "short",
	month: "long",
	day: "numeric"
});
var clock = new Intl.DateTimeFormat("en-IN", {
	timeZone: zone,
	hour: "numeric",
	minute: "2-digit",
	hourCycle: "h12"
});
var hour = new Intl.DateTimeFormat("en-GB", {
	timeZone: zone,
	hour: "numeric",
	hourCycle: "h23"
});
function SlotPicker({ slug, pin, role, slots, initialSlot }) {
	const ready = useHydrated();
	const first = dayKey.format(slots[0].startsAt);
	const last = dayKey.format(slots[slots.length - 1].startsAt);
	const byDay = /* @__PURE__ */ new Map();
	const cursor = /* @__PURE__ */ new Date(`${first}T12:00:00Z`);
	while (dayKey.format(cursor) <= last) {
		byDay.set(dayKey.format(cursor), []);
		cursor.setUTCDate(cursor.getUTCDate() + 1);
	}
	for (const { startsAt } of slots) byDay.get(dayKey.format(startsAt))?.push(startsAt);
	const [day, setDay] = (0, import_react.useState)(initialSlot ? dayKey.format(initialSlot) : first);
	const [choice, setChoice] = (0, import_react.useState)(initialSlot?.toISOString());
	const activeDay = byDay.has(day) ? day : first;
	const times = byDay.get(activeDay) ?? [];
	const selected = times.find((time) => time.toISOString() === choice);
	const groups = [{
		label: "Morning",
		times: times.filter((time) => Number(hour.format(time)) < 12)
	}, {
		label: "Afternoon & evening",
		times: times.filter((time) => Number(hour.format(time)) >= 12)
	}];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		className: "gap-4 rounded-2xl border-[#e6e1f2] shadow-none dark:border-border",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Available times" }) }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
			className: "grid gap-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldLabel, {
					htmlFor: "visit-date",
					children: "Visit date"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NativeSelect, {
					id: "visit-date",
					disabled: !ready,
					value: activeDay,
					className: "w-full [&>select]:h-11",
					onChange: (event) => {
						setDay(event.target.value);
						setChoice(void 0);
					},
					children: [...byDay].map(([date, availability]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(NativeSelectOption, {
						value: date,
						children: [dayLabel.format(/* @__PURE__ */ new Date(`${date}T12:00:00Z`)), availability.length === 0 ? " · No times" : ""]
					}, date))
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-3",
					"aria-live": "polite",
					children: [!times.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "No times available. Choose another date."
					}), groups.filter((group) => group.times.length > 0).map((group) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						"aria-label": group.label,
						className: "grid gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-xs font-semibold text-muted-foreground",
							children: group.label
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "grid grid-cols-2 gap-2 sm:grid-cols-3",
							children: group.times.map((time) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								variant: "outline",
								disabled: !ready,
								"aria-label": formatTime(time),
								"aria-pressed": time === selected,
								onClick: () => setChoice(time.toISOString()),
								className: "h-11 w-full aria-pressed:border-[#65528f] aria-pressed:bg-[#f0eaf9] aria-pressed:text-[#54427b] dark:aria-pressed:bg-[#302642] dark:aria-pressed:text-[#d9c9fa]",
								children: clock.format(time)
							}) }, time.toISOString()))
						})]
					}, group.label))]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-3 border-t pt-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						"aria-live": "polite",
						children: selected ? formatTime(selected) : "Choose a time to continue"
					}), role && role !== "customer" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm",
						children: "Use a customer account to request a visit."
					}) : selected ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						className: "h-11",
						children: role === "customer" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/book/service/$slug",
							params: { slug },
							search: {
								pin,
								slot: selected.toISOString()
							},
							children: "Continue"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/login",
							search: {
								next: "booking",
								package: slug,
								pin,
								slot: selected.toISOString()
							},
							children: "Sign in to request this time"
						})
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						disabled: true,
						className: "h-11",
						children: "Continue"
					})]
				})
			]
		})]
	});
}
export { ServiceBooking as component };
