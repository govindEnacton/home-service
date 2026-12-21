import { CustomerSignIn } from "./customer-sign-in-b4fyw-8A.mjs";
import { Route$15 } from "./router-BWKJnLOW.mjs";
import { require_jsx_runtime } from "../_libs/react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/login-r64tjfsu.js
var import_jsx_runtime = require_jsx_runtime();
function Login() {
	const { email, google } = Route$15.useRouteContext();
	const { error, next, category, package: service, q, slot, pin } = Route$15.useSearch();
	const bookingSlug = next === "tap-repair" ? "tap-repair" : next === "booking" ? service : void 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CustomerSignIn, {
		emailAvailable: email,
		google,
		error,
		destination: next === "bookings" ? "/bookings" : next === "profile" ? "/profile" : "/",
		booking: bookingSlug ? {
			slug: bookingSlug,
			slot,
			pin
		} : void 0,
		storefront: next === "storefront" ? {
			category,
			package: service,
			q
		} : void 0
	});
}
export { Login as component };
