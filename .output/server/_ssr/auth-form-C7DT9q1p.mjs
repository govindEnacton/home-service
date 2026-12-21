import { __toESM } from "../_runtime.mjs";
import { require_react } from "../_libs/react+react-dom.mjs";
import { Link, useNavigate } from "../_libs/@tanstack/react-router+[2...].mjs";
import { useLocation } from "../_libs/tanstack__react-router.mjs";
import { require_lucide_react } from "../_libs/lucide-react.mjs";
import { Alert, AlertDescription, Field, FieldGroup, FieldLabel, Input } from "./input-IsoIm9Y6.mjs";
import { Button } from "./router-BWKJnLOW.mjs";
import { authClient } from "./auth-client-TDbiSA7r.mjs";
import { authRoutes, loginRoleHeader } from "./auth-BJwOL7LG.mjs";
import { AuthBrandPanel } from "./auth-brand-panel-D6vHyafS.mjs";
import { require_jsx_runtime } from "../_libs/react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/auth-form-C7DT9q1p.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_lucide_react = require_lucide_react();
var import_jsx_runtime = require_jsx_runtime();
var portal = {
	provider: { label: "Provider" },
	admin: {
		label: "Admin",
		description: "Review provider profiles and service offerings."
	}
};
function AuthForm({ role, signup = false, next, bookingStatus }) {
	const navigate = useNavigate();
	const hash = useLocation({ select: (location) => location.hash });
	const [ready, setReady] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [message, setMessage] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => setReady(true), []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "grid min-h-svh grid-rows-[auto_1fr] lg:grid-cols-[minmax(20rem,4fr)_4fr] lg:grid-rows-1",
		children: [role === "provider" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthBrandPanel, { role: "provider" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
			className: "flex flex-col justify-between gap-8 bg-primary px-7 py-8 text-primary-foreground lg:px-14 lg:py-12",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2.5 text-lg font-semibold",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_lucide_react.House, {
					size: 21,
					"aria-hidden": "true"
				}), "Home Service"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "hidden max-w-[20ch] text-4xl font-semibold tracking-tight lg:block",
				children: portal.admin.description
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex items-start justify-center px-6 py-10 sm:py-16 lg:items-center",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "w-full max-w-sm",
				"aria-labelledby": "auth-title",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						id: "auth-title",
						className: "text-3xl font-semibold tracking-tight",
						children: signup ? `Create a ${role} account` : `${portal[role].label} sign in`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("form", {
						className: "mt-7",
						method: "post",
						onSubmit: async (event) => {
							event.preventDefault();
							setBusy(true);
							setMessage("");
							const form = new FormData(event.currentTarget);
							const email = String(form.get("email"));
							const password = String(form.get("password"));
							try {
								const result = signup ? await authClient.signUp.email({
									name: String(form.get("name")),
									email,
									password,
									role
								}) : await authClient.signIn.email({
									email,
									password
								}, { headers: { [loginRoleHeader]: role } });
								if (result.error) throw new Error(result.error.message || "Check your details and try again.");
								if (role === "provider") await navigate({
									to: "/provider/$view",
									params: { view: next ?? "overview" },
									search: next === "bookings" ? { status: bookingStatus } : {},
									hash: next ? hash : void 0
								});
								else await navigate({ to: "/dashboard" });
							} catch (error) {
								setMessage(error instanceof Error ? error.message : "Could not connect. Try again.");
							} finally {
								setBusy(false);
							}
						},
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("fieldset", {
							disabled: !ready || busy,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FieldGroup, { children: [
								signup && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldLabel, {
									htmlFor: "name",
									children: "Name"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "name",
									className: "h-10",
									name: "name",
									autoComplete: "name",
									maxLength: 100,
									required: true
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldLabel, {
									htmlFor: "email",
									children: "Email"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "email",
									className: "h-10",
									name: "email",
									type: "email",
									autoComplete: "email",
									required: true
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldLabel, {
									htmlFor: "password",
									children: "Password"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "password",
									className: "h-10",
									name: "password",
									type: "password",
									autoComplete: signup ? "new-password" : "current-password",
									minLength: 8,
									required: true
								})] }),
								message && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Alert, {
									variant: "destructive",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: message })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "lg",
									className: "h-10",
									children: busy ? signup ? "Creating account…" : "Signing in…" : signup ? "Create account" : "Sign in"
								})
							] })
						})
					}),
					role !== "admin" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-5 text-sm text-muted-foreground",
						children: [signup ? "Already have an account? " : "New to Home Service? ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "link",
							asChild: true,
							className: "h-auto px-0 font-semibold underline underline-offset-4",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: signup ? authRoutes[role].login : authRoutes[role].signup,
								children: signup ? "Sign in" : "Create an account"
							})
						})]
					})
				]
			})
		})]
	});
}
export { AuthForm };
