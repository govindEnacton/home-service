import { __toESM } from "../_runtime.mjs";
import { require_react } from "../_libs/react+react-dom.mjs";
import { Link } from "../_libs/@tanstack/react-router+[2...].mjs";
import { useRouter } from "../_libs/@tanstack/react-router+[...].mjs";
import { require_lucide_react } from "../_libs/lucide-react.mjs";
import { cva } from "../_libs/class-variance-authority+clsx.mjs";
import { cn } from "../_libs/cn.mjs";
import { Slot } from "../_libs/@radix-ui/react-accordion+[...].mjs";
import { require_jsx_runtime } from "../_libs/react.mjs";
import { Button, Card, CardContent, actOnRequest, getStartCode } from "./router-BWKJnLOW.mjs";
import { Alert, AlertDescription, Field, FieldLabel, Input } from "./input-IsoIm9Y6.mjs";
// node_modules/.nitro/vite/services/ssr/assets/request-list-B5_rMQlr.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_lucide_react = require_lucide_react();
var import_jsx_runtime = require_jsx_runtime();
var badgeVariants = cva("group/badge inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-4xl border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-all focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-3!", {
	variants: { variant: {
		default: "bg-primary text-primary-foreground [a]:hover:bg-primary/80",
		secondary: "bg-secondary text-secondary-foreground [a]:hover:bg-secondary/80",
		success: "border-green-200 bg-green-50 text-green-800 dark:border-green-800 dark:bg-green-950 dark:text-green-200",
		warning: "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200",
		negative: "border-red-200 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-200",
		destructive: "bg-destructive/10 text-destructive focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:focus-visible:ring-destructive/40 [a]:hover:bg-destructive/20",
		outline: "border-border text-foreground [a]:hover:bg-muted [a]:hover:text-muted-foreground",
		ghost: "hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted/50",
		link: "text-primary underline-offset-4 hover:underline"
	} },
	defaultVariants: { variant: "default" }
});
function Badge({ className, variant = "default", asChild = false, ...props }) {
	const Comp = asChild ? Slot : "span";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Comp, {
		"data-slot": "badge",
		"data-variant": variant,
		className: cn(badgeVariants({ variant }), className),
		...props
	});
}
function NativeSelect({ className, size = "default", ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("group/native-select relative w-fit has-[select:disabled]:opacity-50", className),
		"data-slot": "native-select-wrapper",
		"data-size": size,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
			"data-slot": "native-select",
			"data-size": size,
			className: "h-8 w-full min-w-0 appearance-none rounded-lg border border-input bg-transparent py-1 pr-8 pl-2.5 text-sm transition-colors outline-none select-none selection:bg-primary selection:text-primary-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-[size=sm]:h-7 data-[size=sm]:rounded-[min(var(--radius-md),10px)] data-[size=sm]:py-0.5 dark:bg-input/30 dark:hover:bg-input/50 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
			...props
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.ChevronDownIcon, {
			className: "pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted-foreground select-none",
			"aria-hidden": "true",
			"data-slot": "native-select-icon"
		})]
	});
}
function NativeSelectOption({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
		"data-slot": "native-select-option",
		className: cn("bg-[Canvas] text-[CanvasText]", className),
		...props
	});
}
function NativeSelectOptGroup({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("optgroup", {
		"data-slot": "native-select-optgroup",
		className: cn("bg-[Canvas] text-[CanvasText]", className),
		...props
	});
}
var formValue = (form, key) => String(form.get(key) ?? "");
function ActionForm({ children, onAction, success }) {
	const router = useRouter();
	const [ready, setReady] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)("");
	const [saved, setSaved] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => setReady(true), []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		method: "post",
		className: "space-y-4",
		onSubmit: async (event) => {
			event.preventDefault();
			setBusy(true);
			setError("");
			setSaved(false);
			const form = new FormData(event.currentTarget, event.nativeEvent.submitter);
			try {
				await onAction(form);
				await router.invalidate();
				setSaved(true);
			} catch (error) {
				setError(error instanceof Error ? error.message : "Could not save your changes. Try again.");
			} finally {
				setBusy(false);
			}
		},
		children: [
			children(!ready || busy),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Alert, {
				variant: "destructive",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: error })
			}),
			saved && success && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				className: "text-sm font-medium text-primary",
				children: success
			})
		]
	});
}
var tones = {
	Pending: "warning",
	Held: "warning",
	"Proposed visit": "warning",
	"In Progress": "warning",
	Approved: "success",
	Accepted: "success",
	Available: "success",
	Booked: "success",
	"Confirmed visit": "success",
	Completed: "success",
	Unavailable: "secondary",
	Past: "secondary",
	"Overlaps custom slot": "secondary",
	Rejected: "negative",
	Declined: "negative",
	Cancelled: "negative",
	Expired: "negative",
	"Ended Early": "negative"
};
function StatusBadge({ status }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
		variant: tones[status],
		children: status
	});
}
var requestStatusLabels = {
	pending: "Pending",
	accepted: "Accepted",
	declined: "Declined",
	expired: "Expired",
	cancelled: "Cancelled",
	in_progress: "In Progress",
	completed: "Completed",
	ended_early: "Ended Early"
};
var slotDay = new Intl.DateTimeFormat("en-IN", {
	timeZone: "Asia/Kolkata",
	weekday: "short",
	day: "numeric",
	month: "short",
	year: "numeric"
});
var slotTime = new Intl.DateTimeFormat("en-IN", {
	timeZone: "Asia/Kolkata",
	hour: "numeric",
	minute: "2-digit"
});
var formatter = new Intl.DateTimeFormat("en-IN", {
	timeZone: "Asia/Kolkata",
	month: "short",
	day: "numeric",
	hour: "numeric",
	minute: "2-digit",
	timeZoneName: "short"
});
var formatTime = (value) => formatter.format(new Date(value));
function timeRemaining(deadline, now) {
	const minutes = Math.max(0, Math.ceil((deadline.getTime() - now) / 6e4));
	const hours = Math.floor(minutes / 60);
	return minutes === 0 ? "deadline reached" : `${hours > 0 ? `${hours}h ` : ""}${minutes % 60}m left`;
}
function RequestList({ provider = false, requests, slots = [], onRetry, onAccepted, emptyMessage, showHeading = true }) {
	const [now, setNow] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		const update = () => setNow(Date.now());
		update();
		const timer = setInterval(update, 15e3);
		return () => clearInterval(timer);
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		id: "requests",
		"aria-labelledby": showHeading ? "requests-title" : void 0,
		children: [showHeading && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
			id: "requests-title",
			className: "mb-3 flex items-center gap-2 text-xl font-semibold",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.ClipboardList, {
				size: 19,
				"aria-hidden": "true"
			}), provider ? "Incoming requests" : "My requests"]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: requests.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "divide-y",
			children: requests.map((request) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "scroll-mt-20 space-y-3 py-4 first:pt-0 last:pb-0",
				id: `request-${request.id}`,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "font-semibold",
									children: request.serviceName
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 wrap-break-word",
									children: request.description
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-muted-foreground",
									children: [request.otherName, request.postalCode].filter(Boolean).join(" · ")
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, { status: requestStatusLabels[request.status] })]
					}),
					request.deadline && request.status === "pending" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-muted-foreground",
						children: [
							"Response due ",
							formatTime(request.deadline),
							now ? ` · ${timeRemaining(request.deadline, now)}` : ""
						]
					}),
					request.visit && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1 text-muted-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, { status: request.visit.confirmedAt ? "Confirmed visit" : "Proposed visit" }),
							" · ",
							formatTime(request.visit.startsAt),
							" – ",
							formatTime(request.visit.endsAt)
						] }), !request.visit.confirmedAt && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							"Confirm by ",
							formatTime(request.visit.holdUntil),
							now ? ` · ${timeRemaining(request.visit.holdUntil, now)}` : ""
						] })]
					}),
					request.status === "accepted" && !request.visit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-muted-foreground",
						children: "Waiting for a new visit time."
					}),
					provider && request.address && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Job address" }),
						" · ",
						request.address
					] }),
					request.otherPhone && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: provider ? "Customer phone" : "Provider phone" }),
						" · ",
						request.otherPhone
					] }),
					request.reason && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Reason" }),
						" · ",
						request.reason
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RequestActions, {
						provider,
						request,
						slots,
						now,
						onAccepted
					}),
					onRetry && request.postalCode && [
						"expired",
						"declined",
						"cancelled",
						"ended_early"
					].includes(request.status) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => onRetry(request),
						children: request.status === "expired" || request.status === "declined" ? "Choose another provider" : "New request"
					})
				]
			}, request.id))
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-muted-foreground",
			children: emptyMessage ?? (provider ? "New requests will appear here once customers find your approved offerings." : "Requests you send to a provider will appear here.")
		}) }) })]
	});
}
function RequestActions({ request, provider, slots, now, onAccepted }) {
	const id = (0, import_react.useId)();
	const [close, setClose] = (0, import_react.useState)(false);
	const [start, setStart] = (0, import_react.useState)();
	const pending = request.status === "pending" && (!request.deadline || request.deadline.getTime() > now);
	const accepted = request.status === "accepted";
	const progress = request.status === "in_progress";
	const held = request.visit && !request.visit.confirmedAt && request.visit.holdUntil.getTime() > now;
	const confirmed = Boolean(request.visit?.confirmedAt);
	const available = slots.filter((slot) => slot.status === "available" && !slot.reserved && slot.startsAt.getTime() > now);
	const slotsByDay = /* @__PURE__ */ new Map();
	if (provider && (pending || accepted && !confirmed && !held)) for (const slot of available) {
		const day = slotDay.format(slot.startsAt);
		const windows = slotsByDay.get(day);
		if (windows) windows.push(slot);
		else slotsByDay.set(day, [slot]);
	}
	const send = (action, extra) => actOnRequest({ data: {
		requestId: request.id,
		action,
		...extra
	} });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		provider && (pending || accepted && !confirmed && !held) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [available.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ActionForm, {
			onAction: async (form) => {
				await send("propose", { slotStart: formValue(form, "slot") });
				if (pending) await onAccepted?.(request);
			},
			children: (busy) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-end gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, {
					className: "w-auto max-w-full",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldLabel, {
						htmlFor: `${id}-slot`,
						children: "Visit slot"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(NativeSelect, {
						id: `${id}-slot`,
						name: "slot",
						defaultValue: "",
						required: true,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NativeSelectOption, {
							value: "",
							disabled: true,
							children: "Choose an available slot"
						}), [...slotsByDay].map(([day, windows]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NativeSelectOptGroup, {
							label: day,
							children: windows.map((slot) => {
								const end = slotDay.format(slot.endsAt) === day ? slotTime.format(slot.endsAt) : formatTime(slot.endsAt);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(NativeSelectOption, {
									value: slot.startsAt.toISOString(),
									children: [
										slotTime.format(slot.startsAt),
										" – ",
										end
									]
								}, slot.startsAt.toISOString());
							})
						}, day))]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					disabled: busy,
					children: pending ? "Accept and propose" : "Propose another time"
				})]
			})
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			variant: "outline",
			asChild: true,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/provider/$view",
				params: { view: "availability" },
				children: "Manage availability"
			})
		}), pending && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ActionForm, {
			onAction: () => send("decline"),
			children: (busy) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "outline",
				disabled: busy,
				children: "Decline request"
			})
		})] }),
		!provider && accepted && held && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ActionForm, {
			onAction: (form) => send(formValue(form, "choice") === "different" ? "reschedule" : "confirm"),
			children: (busy) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					name: "choice",
					value: "confirm",
					disabled: busy,
					children: "Confirm visit"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					name: "choice",
					value: "different",
					variant: "outline",
					disabled: busy,
					children: "Request a different time"
				})]
			})
		}),
		accepted && confirmed && (provider ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ActionForm, {
			onAction: (form) => send("start", { code: formValue(form, "code") }),
			children: (busy) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-end gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, {
					className: "w-40",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldLabel, {
						htmlFor: `${id}-code`,
						children: "Start code"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: `${id}-code`,
						name: "code",
						inputMode: "numeric",
						pattern: "[0-9]{6}",
						maxLength: 6,
						required: true
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					disabled: busy,
					children: "Start visit"
				})]
			})
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ActionForm, {
			onAction: async () => setStart(await getStartCode({ data: { requestId: request.id } })),
			children: (busy) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				disabled: busy,
				children: "Show start code"
			})
		}), start && (new Date(start.expiresAt).getTime() > now ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			role: "status",
			children: [
				"Share ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
					className: "font-mono text-lg",
					children: start.code
				}),
				" when the provider arrives. Valid for 10 minutes after it was issued."
			]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			role: "status",
			children: "The start code expired. Show a new code when the provider arrives."
		}))] })),
		progress && provider && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ActionForm, {
			onAction: () => send("complete"),
			children: (busy) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				disabled: busy,
				children: "Mark complete"
			})
		}),
		(accepted || progress || pending && !provider) && (close ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ActionForm, {
			onAction: async (form) => {
				await send(progress ? "end" : "cancel", { reason: formValue(form, "reason") });
				setClose(false);
			},
			children: (busy) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-end gap-2",
				children: [
					!pending && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, {
						className: "max-w-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldLabel, {
							htmlFor: `${id}-reason`,
							children: "Reason"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: `${id}-reason`,
							name: "reason",
							maxLength: 400,
							required: true
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "destructive",
						disabled: busy,
						children: progress ? "Confirm early ending" : "Confirm cancellation"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						type: "button",
						onClick: () => setClose(false),
						children: "Go back"
					})
				]
			})
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			variant: "outline",
			type: "button",
			onClick: () => setClose(true),
			children: progress ? "End visit early" : "Cancel request"
		}))
	] });
}
export { ActionForm, Badge, NativeSelect, NativeSelectOption, RequestList, StatusBadge, formValue, formatTime, requestStatusLabels };
