import { CustomerSignIn } from "./customer-sign-in-b4fyw-8A.mjs";
import { Route$12 } from "./router-BWKJnLOW.mjs";
import { require_jsx_runtime } from "../_libs/react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/signup-CaFly7pf.js
var import_jsx_runtime = require_jsx_runtime();
function Signup() {
	const { email, google } = Route$12.useRouteContext();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CustomerSignIn, {
		emailAvailable: email,
		google
	});
}
export { Signup as component };
