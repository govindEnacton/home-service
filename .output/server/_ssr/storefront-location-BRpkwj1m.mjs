import { __toESM } from "../_runtime.mjs";
import { require_react } from "../_libs/react+react-dom.mjs";
import { useRouter } from "../_libs/@tanstack/react-router+[...].mjs";
import { require_lucide_react } from "../_libs/lucide-react.mjs";
import { Alert, AlertDescription, Field, FieldDescription, FieldLabel, Input } from "./input-IsoIm9Y6.mjs";
import { Button, saveStorefrontPin } from "./router-BWKJnLOW.mjs";
import { Dialog as Dialog$1, DialogClose, DialogContent as DialogContent$1, DialogDescription as DialogDescription$1, DialogOverlay, DialogPortal, DialogTitle as DialogTitle$1, DialogTrigger as DialogTrigger$1 } from "../_libs/@radix-ui/react-dialog+[...].mjs";
import { require_jsx_runtime } from "../_libs/react.mjs";
import { pinPattern } from "./provider-details-BS4_tQES.mjs";
// node_modules/.nitro/vite/services/ssr/assets/storefront-location-BRpkwj1m.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_lucide_react = require_lucide_react();
var import_jsx_runtime = require_jsx_runtime();
var Dialog = Dialog$1;
var DialogTrigger = DialogTrigger$1;
var DialogTitle = DialogTitle$1;
var DialogDescription = DialogDescription$1;
function DialogContent({ children, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, { className: "fixed inset-0 z-50 bg-black/40 motion-safe:data-[state=open]:animate-in motion-safe:data-[state=open]:fade-in-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent$1, {
		...props,
		className: "fixed top-1/2 left-1/2 z-50 grid max-h-[calc(100dvh-2rem)] w-[min(calc(100%-2rem),25rem)] -translate-x-1/2 -translate-y-1/2 gap-5 overflow-y-auto rounded-2xl border bg-background p-6 text-foreground shadow-xl outline-none motion-safe:data-[state=open]:animate-in motion-safe:data-[state=open]:fade-in-0 motion-safe:data-[state=open]:zoom-in-95",
		children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogClose, {
			asChild: true,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				size: "icon",
				variant: "ghost",
				"aria-label": "Close",
				className: "absolute top-3 right-3 size-10",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.X, { "aria-hidden": "true" })
			})
		})]
	})] });
}
function StorefrontLocation({ pin, guestPinToSave }) {
	const router = useRouter();
	const [ready, setReady] = (0, import_react.useState)(false);
	const [open, setOpen] = (0, import_react.useState)(false);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)("");
	const attempted = (0, import_react.useRef)(void 0);
	(0, import_react.useEffect)(() => setReady(true), []);
	(0, import_react.useEffect)(() => {
		if (!guestPinToSave || attempted.current === guestPinToSave) return;
		attempted.current = guestPinToSave;
		saveStorefrontPin({ data: {
			pin: guestPinToSave,
			useGuestDefault: true
		} }).then(() => router.invalidate()).catch(() => setError("Your browser remembered the PIN. Open Service location to retry saving it to your account."));
	}, [guestPinToSave, router]);
	async function save(event) {
		event.preventDefault();
		const value = String(new FormData(event.currentTarget).get("pin") ?? "").trim();
		if (!pinPattern.test(value)) {
			setError("Enter a six-digit PIN code.");
			return;
		}
		setSaving(true);
		setError("");
		try {
			await saveStorefrontPin({ data: { pin: value } });
			await router.invalidate();
			setOpen(false);
		} catch {
			setError("Couldn’t save your location. Try again.");
		} finally {
			setSaving(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Dialog, {
		open,
		onOpenChange: (value) => {
			setOpen(value);
			setError("");
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTrigger, {
				asChild: true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					type: "button",
					disabled: !ready,
					"aria-label": pin ? `Change PIN code, current PIN ${pin}` : "Set PIN code",
					variant: "outline",
					className: "h-11 rounded-full px-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.MapPin, { "aria-hidden": "true" }), pin ?? "Set PIN"]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-1 pr-8",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
					className: "text-xl font-semibold tracking-tight",
					children: "Service location"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
					className: "text-sm text-muted-foreground",
					children: "Enter the PIN code for the address where you need the service."
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "grid gap-5",
				onSubmit: (event) => void save(event),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldLabel, {
							htmlFor: "storefront-pin",
							children: "PIN code"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							className: "h-11",
							id: "storefront-pin",
							name: "pin",
							inputMode: "numeric",
							autoComplete: "postal-code",
							required: true,
							pattern: pinPattern.source,
							maxLength: 6,
							placeholder: "395001",
							defaultValue: pin,
							"aria-describedby": "storefront-pin-help"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldDescription, {
							id: "storefront-pin-help",
							children: "We’ll remember your PIN for your next search."
						})
					] }),
					error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Alert, {
						variant: "destructive",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: error })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						className: "h-11",
						disabled: saving,
						children: saving ? "Saving…" : "Save location"
					})
				]
			})] }),
			error && !open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				role: "status",
				className: "sr-only",
				children: error
			})
		]
	});
}
export { StorefrontLocation };
