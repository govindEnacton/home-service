import { Alert, AlertDescription } from "./input-IsoIm9Y6.mjs";
import { CustomerAccountNav } from "./customer-account-nav-CigOvWJI.mjs";
import { ProfileForm, useDashboardActions } from "./dashboard-common-CIf4vumU.mjs";
import { Route$13 } from "./router-BWKJnLOW.mjs";
import { require_jsx_runtime } from "../_libs/react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/profile-BKvKWUG9.js
var import_jsx_runtime = require_jsx_runtime();
function Profile() {
	const { profile, name, phone, inbox } = Route$13.useLoaderData();
	const { signOut, signOutError } = useDashboardActions("customer");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "storefront min-h-svh bg-background",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CustomerAccountNav, { inbox }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
			className: "mx-auto grid max-w-5xl gap-5 px-4 py-8 sm:px-6 sm:py-12",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-3xl font-extrabold tracking-tight sm:text-4xl",
						children: "Profile"
					}), signOut]
				}),
				signOutError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Alert, {
					variant: "destructive",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: "Could not sign out. Try again." })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "max-w-xl",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfileForm, {
						address: profile?.address,
						phone,
						name,
						defaultPostalCode: profile?.postalCode
					})
				})
			]
		})]
	});
}
export { Profile as component };
