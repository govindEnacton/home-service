import { __toESM } from "../_runtime.mjs";
import { require_react } from "../_libs/react+react-dom.mjs";
import { useNavigate } from "../_libs/@tanstack/react-router+[2...].mjs";
import { useRouter } from "../_libs/@tanstack/react-router+[...].mjs";
import { require_lucide_react } from "../_libs/lucide-react.mjs";
import { Alert, AlertDescription, Field, FieldGroup, FieldLabel, Input } from "./input-IsoIm9Y6.mjs";
import { Button } from "./router-BWKJnLOW.mjs";
import { authClient } from "./auth-client-TDbiSA7r.mjs";
import { AuthBrandPanel } from "./auth-brand-panel-D6vHyafS.mjs";
import { require_jsx_runtime } from "../_libs/react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/customer-sign-in-b4fyw-8A.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_lucide_react = require_lucide_react();
var import_jsx_runtime = require_jsx_runtime();
var googleErrors = {
	account_not_linked: "Sign in with an email code once to verify your existing account. Then you can use Google with the same email.",
	customer_account_required: "This email belongs to a provider or admin. Use the sign-in page for your account.",
	google_email_unverified: "Choose a Google account with a verified email, or continue with email."
};
function CustomerSignIn({ emailAvailable, google, error, storefront, booking, destination = "/" }) {
	const navigate = useNavigate();
	const router = useRouter();
	const bookingDestination = booking ? {
		to: "/book/service/$slug",
		params: { slug: booking.slug },
		search: {
			slot: booking.slot,
			pin: booking.pin
		}
	} : void 0;
	const [email, setEmail] = (0, import_react.useState)("");
	const [sent, setSent] = (0, import_react.useState)(false);
	const [ready, setReady] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [message, setMessage] = (0, import_react.useState)(() => {
		if (!error) return "";
		return Object.hasOwn(googleErrors, error) ? googleErrors[error] : "Google sign-in couldn’t finish. Try again or continue with email.";
	});
	const [notice, setNotice] = (0, import_react.useState)("");
	const [resendAt, setResendAt] = (0, import_react.useState)(0);
	const emailInput = (0, import_react.useRef)(null);
	const codeInput = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => setReady(true), []);
	(0, import_react.useEffect)(() => {
		if (!resendAt) return;
		const timer = window.setTimeout(() => setResendAt(0), Math.max(0, resendAt - Date.now()));
		return () => window.clearTimeout(timer);
	}, [resendAt]);
	(0, import_react.useEffect)(() => {
		if (sent && !busy) codeInput.current?.focus();
	}, [
		sent,
		busy,
		message
	]);
	async function sendCode() {
		if (!emailAvailable) {
			setMessage("This app needs a configured email sender before it can send sign-in codes.");
			return;
		}
		setBusy(true);
		setMessage("");
		setNotice("");
		try {
			const result = await authClient.emailOtp.sendVerificationOtp({
				email: email.trim().toLowerCase(),
				type: "sign-in"
			});
			if (result.error) throw new Error(result.error.status === 429 ? "Too many requests. Wait a minute and try again." : "Couldn’t request a code. Try again.");
			if (sent) {
				if (codeInput.current) codeInput.current.value = "";
				setNotice("A new code was requested. Check your inbox.");
			}
			setSent(true);
			setResendAt(Date.now() + 3e4);
		} catch (cause) {
			setMessage(cause instanceof Error ? cause.message : "Couldn’t request a code. Try again.");
		} finally {
			setBusy(false);
		}
	}
	async function submit(event) {
		event.preventDefault();
		if (!sent) {
			await sendCode();
			return;
		}
		const otp = String(new FormData(event.currentTarget).get("otp")).trim();
		setBusy(true);
		setMessage("");
		try {
			const result = await authClient.signIn.emailOtp({
				email: email.trim().toLowerCase(),
				otp
			});
			if (result.error) {
				const expired = result.error.code === "OTP_EXPIRED" || result.error.code === "TOO_MANY_ATTEMPTS";
				if (result.error.status === 429) throw new Error("Too many attempts. Wait a minute and try again.");
				throw new Error(expired ? "Request a new code to continue." : "The code didn’t match. Check your email and try again.");
			}
			if (bookingDestination) await navigate({
				...bookingDestination,
				replace: true
			});
			else if (storefront) await navigate({
				to: "/",
				search: storefront,
				replace: true
			});
			else await navigate({
				to: destination,
				search: {},
				replace: true
			});
		} catch (cause) {
			setMessage(cause instanceof Error ? cause.message : "Couldn’t sign in. Try again.");
		} finally {
			setBusy(false);
		}
	}
	const form = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "grid w-full max-w-sm gap-6",
		"aria-labelledby": "customer-sign-in",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				id: "customer-sign-in",
				className: "text-3xl font-semibold tracking-tight",
				children: sent ? "Check your email" : "Continue to Home Service"
			}), sent && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-2 wrap-anywhere text-sm text-muted-foreground",
				children: [
					"Enter the 6-digit sign-in code for ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: email.trim() }),
					". It expires in 5 minutes."
				]
			})] }),
			google && !sent && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					variant: "outline",
					size: "lg",
					className: "w-full",
					disabled: !ready || busy,
					onClick: async () => {
						setBusy(true);
						setMessage("");
						try {
							if ((await authClient.signIn.social({
								provider: "google",
								callbackURL: bookingDestination ? router.buildLocation(bookingDestination).href : storefront ? router.buildLocation({
									to: "/",
									search: storefront
								}).href : destination,
								errorCallbackURL: booking ? router.buildLocation({
									to: "/login",
									search: {
										next: "booking",
										package: booking.slug,
										slot: booking.slot,
										pin: booking.pin
									}
								}).href : storefront ? router.buildLocation({
									to: "/login",
									search: {
										next: "storefront",
										...storefront
									}
								}).href : "/login"
							})).error) throw new Error();
						} catch {
							setMessage("Couldn’t open Google sign-in. Try again or continue with email.");
							setBusy(false);
						}
					},
					children: "Continue with Google"
				}), emailAvailable && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3 text-xs text-muted-foreground",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "flex-1 border-t" }),
						"or",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "flex-1 border-t" })
					]
				})]
			}),
			(emailAvailable || !google) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("form", {
				method: "post",
				onSubmit: (event) => void submit(event),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("fieldset", {
					disabled: !ready || busy,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FieldGroup, {
						className: "gap-4",
						children: [
							sent ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldLabel, {
								htmlFor: "otp",
								children: "Sign-in code"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "otp",
								name: "otp",
								autoComplete: "one-time-code",
								inputMode: "numeric",
								pattern: "[0-9]{6}",
								maxLength: 6,
								required: true,
								ref: codeInput,
								className: "h-10"
							})] }, "code") : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldLabel, {
								htmlFor: "email",
								children: "Email"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "email",
								name: "email",
								type: "email",
								autoComplete: "email",
								required: true,
								maxLength: 254,
								value: email,
								onChange: (event) => setEmail(event.target.value),
								ref: emailInput,
								className: "h-10"
							})] }, "email"),
							notice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								role: "status",
								className: "text-sm text-muted-foreground",
								children: notice
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "lg",
								className: "w-full",
								children: [busy ? sent ? "Working…" : "Please wait…" : sent ? "Sign in" : "Continue with email", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.ArrowRight, { "aria-hidden": "true" })]
							})
						]
					})
				})
			}),
			message && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Alert, {
				variant: "destructive",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: message })
			}),
			sent && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "link",
					className: "px-0",
					disabled: busy,
					onClick: () => {
						setSent(false);
						setMessage("");
						setNotice("");
						requestAnimationFrame(() => emailInput.current?.focus());
					},
					children: "Change email"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "link",
					className: "px-0",
					disabled: busy || resendAt > 0,
					onClick: () => void sendCode(),
					children: "Resend code"
				})]
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "grid min-h-svh grid-rows-[auto_1fr] bg-background lg:grid-cols-[minmax(20rem,4fr)_4fr] lg:grid-rows-1",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthBrandPanel, { role: "customer" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex items-start justify-center px-6 py-10 sm:py-16 lg:items-center",
			children: form
		})]
	});
}
export { CustomerSignIn };
