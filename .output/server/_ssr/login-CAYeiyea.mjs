import { AuthForm } from "./auth-form-C7DT9q1p.mjs";
import { Route$5 } from "./router-BWKJnLOW.mjs";
import { require_jsx_runtime } from "../_libs/react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/login-CAYeiyea.js
var import_jsx_runtime = require_jsx_runtime();
function ProviderLogin() {
	const { next, status } = Route$5.useSearch();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthForm, {
		role: "provider",
		next,
		bookingStatus: status
	});
}
export { ProviderLogin as component };
